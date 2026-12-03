// Translates the page via the Worker's /tr (Mistral); cached in memory and local storage.
import { LANGS, RTL } from '../data/langs';

const box = document.querySelector<HTMLElement>('[data-lang]');
const api = document.getElementById('ai')?.dataset.api;
if (box && api) {
  const q = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!;
  const btn = q<HTMLButtonElement>('[data-lang-btn]'), menu = q('[data-lang-menu]'), list = q('[data-lang-list]');
  const find = q<HTMLInputElement>('[data-lang-q]'), cur = q('[data-lang-cur]');
  const SKIP = 'script,style,noscript,code,pre,svg,textarea,select,[translate="no"]';
  const LET = /\p{L}/u, URL_ = /@|https?:\/\//;
  const NAME = /^\s*\S\S*\p{Lu}\S*\s*$/u; // SAFe, GenAI, GitHub stay as they are
  const en = new Intl.DisplayNames(['en'], { type: 'language' });
  const name = (c: string) => {
    try { return new Intl.DisplayNames([c], { type: 'language' }).of(c) ?? c; } catch { return c; }
  };
  const langs = LANGS.map((c) => ({ c, n: name(c), e: en.of(c) ?? c }))
    .filter((l) => l.e !== l.c)
    .map((l) => ({ ...l, n: l.n[0].toLocaleUpperCase(l.c) + l.n.slice(1) }))
    .sort((a, b) => (a.c === 'en' ? -1 : b.c === 'en' ? 1 : a.e.localeCompare(b.e)));

  const dicts: Record<string, Record<string, string>> = {};
  const dict = (l: string) => (dicts[l] ??= JSON.parse(localStorage.getItem(`tr4:${l}`) ?? '{}'));
  const keep = (l: string) => { try { localStorage.setItem(`tr4:${l}`, JSON.stringify(dicts[l])); } catch {} };
  const title = document.title;
  let lang = 'en';

  // A slot is a text node or attribute; o is its English text, l the last value written.
  type Slot = { n: Node; at: string; o: string };
  const ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
  const memo = new WeakMap<Node, Record<string, { o: string; l: string }>>();
  const val = (n: Node, at: string) => (at === '#' ? (n as Text).data : (n as Element).getAttribute(at) ?? '');
  const ok = (o: string) => LET.test(o) && !URL_.test(o) && !NAME.test(o);
  const slot = (n: Node, at: string, out: Slot[]) => {
    const m = memo.get(n) ?? {};
    memo.set(n, m);
    const v = val(n, at);
    if (!m[at] || v !== m[at].l) m[at] = { o: v, l: v }; // new, or changed by the page
    if (ok(m[at].o)) out.push({ n, at, o: m[at].o });
  };
  const slots = () => {
    const out: Slot[] = [];
    const skip = (e: Element | null) => !e || !!e.closest(SKIP);
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (!skip(n.parentElement)) slot(n, '#', out);
    document.querySelectorAll('[data-generate]').forEach((e) => slot(e, 'data-generate', out)); // typed hero roles
    document.body.querySelectorAll(ATTR.map((a) => `[${a}]`).join()).forEach((e) => {
      if (!e.closest('[translate="no"]')) ATTR.forEach((a) => e.hasAttribute(a) && slot(e, a, out));
    });
    return out;
  };
  const keys = (s: Slot) => (s.at === 'data-generate' ? s.o.split('|') : [s.o]).map((k) => k.trim());
  const put = (s: Slot, d: Record<string, string> | null) => {
    const tr = (o: string) => {
      const k = o.trim(), v = d?.[k] && fix(k, d[k]);
      return v ? o.replace(k, v) : o;
    };
    const x = s.at === 'data-generate' ? s.o.split('|').map(tr).join('|') : tr(s.o);
    if (val(s.n, s.at) !== x) s.at === '#' ? ((s.n as Text).data = x) : (s.n as Element).setAttribute(s.at, x);
    memo.get(s.n)![s.at].l = x;
  };
  const unsplit = () => document.querySelectorAll<HTMLElement>('[data-split],[data-split-scroll]').forEach((el: any) => {
    el.split?.revert();
    el.split = null;
  });

  // Restores names the model bent by a letter or two.
  const names = [...new Set([...document.querySelectorAll('[data-name]')].flatMap((e) => e.textContent!.match(/\p{Lu}\p{L}{2,}/gu) ?? []))];
  const dist = (a: string, b: string) => {
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  };
  // Names travel as [[0]], [[1]]… so they are never transliterated.
  const hide = (t: string) => names.reduce((o, n, i) => o.replace(new RegExp(`\\b${n}\\b`, 'g'), `[[${i}]]`), t);
  const show = (t: string) => t.replace(/\[\[(\d+)\]\]/g, (m, i) => names[+i] ?? m);
  const fix = (src: string, out: string) =>
    names.reduce((o, n) => (!src.includes(n) || o.includes(n) ? o : o.replace(/\p{L}+/gu, (w) => (w !== n && dist(w, n) <= 2 && w.length > 3 ? n : w))), out);

  const busy = new Set<string>();
  const fetchAll = async (l: string, need: string[], paint: () => void) => {
    const d = dict(l);
    need.forEach((k) => busy.add(`${l}|${k}`));
    const parts: string[][] = [];
    for (let i = 0; i < need.length; i += 15) parts.push(need.slice(i, i + 15));
    const next = async (): Promise<void> => {
      const p = parts.shift();
      if (!p) return;
      try {
        if (lang !== l) return;
        const r = await fetch(`${api}/tr`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ to: l, texts: p.map(hide) }) });
        if (!r.ok) throw new Error(String(r.status));
        const out: string[] = await r.json();
        p.forEach((k, j) => (d[k] = out[j] ? fix(k, show(out[j])) : k));
        keep(l);
        if (lang === l) paint();
      } finally {
        p.forEach((k) => busy.delete(`${l}|${k}`));
      }
      return next();
    };
    await Promise.all(Array.from({ length: 10 }, next));
  };

  const apply = async (l: string) => {
    const changed = lang !== l;
    lang = l;
    document.documentElement.lang = l;
    if (changed) dispatchEvent(new CustomEvent('lang', { detail: l }));
    document.documentElement.toggleAttribute('data-rtl', RTL.includes(l));
    cur.textContent = l;
    if (l !== 'en') unsplit();
    if (l === 'en') {
      slots().forEach((n) => put(n, null));
      document.title = title;
      return;
    }
    const d = dict(l);
    const paint = () => {
      slots().forEach((n) => put(n, d));
      document.title = d[title] ?? title;
    };
    paint();
    const need = [...new Set([title, ...slots().flatMap(keys)])].filter((k) => !(k in d) && !busy.has(`${l}|${k}`));
    if (!need.length) return;
    btn.classList.add('animate-pulse');
    try {
      await fetchAll(l, need, paint);
    } catch (e) {
      console.error('translate', e);
    } finally {
      if (![...busy].some((k) => k.startsWith(`${l}|`))) btn.classList.remove('animate-pulse');
    }
  };

  // New text is translated as it appears.
  let t = 0;
  new MutationObserver((ms) => {
    if (lang === 'en' || ms.every((m) => (m.target.parentElement ?? (m.target as Element)).closest?.('[data-lang],[translate="no"]'))) return;
    clearTimeout(t);
    t = window.setTimeout(() => apply(lang), 250);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTR });

  const draw = () => {
    const s = find.value.trim().toLowerCase();
    list.innerHTML = langs
      .filter((l) => !s || `${l.n} ${l.e} ${l.c}`.toLowerCase().includes(s))
      .map((l) => `<li><button type="button" role="option" aria-selected="${l.c === lang}" data-c="${l.c}" lang="${l.c}"
        class="flex w-full items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-pale ${l.c === lang ? 'font-semibold text-accent' : ''}">
        <span>${l.n}</span>${l.n === l.e ? '' : `<small class="text-xs text-ink-soft">${l.e}</small>`}</button></li>`)
      .join('');
  };
  const open = (o: boolean) => {
    menu.hidden = !o;
    btn.setAttribute('aria-expanded', String(o));
    if (o) { find.value = ''; draw(); find.focus({ preventScroll: true }); }
  };
  btn.addEventListener('click', () => open(!!menu.hidden));
  find.addEventListener('input', draw);
  find.addEventListener('keydown', (e) => e.key === 'Enter' && list.querySelector<HTMLElement>('[data-c]')?.click());
  list.addEventListener('click', (e) => {
    const c = (e.target as Element).closest<HTMLElement>('[data-c]')?.dataset.c;
    if (!c) return;
    open(false);
    try { localStorage.setItem('lang', c); } catch {}
    apply(c);
  });
  document.addEventListener('click', (e) => !box.contains(e.target as Node) && open(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !menu.hidden && (open(false), btn.focus()));

  const saved = localStorage.getItem('lang');
  if (saved && saved !== 'en' && LANGS.includes(saved)) document.fonts.ready.then(() => setTimeout(() => apply(saved), 50));
}
