// Chat and fit check through the API; in-browser search when the AI is unavailable.
import { lenis } from './motion';
import { within } from './dom';
import { track } from './track';
type Src = { t: string; s: string; u: string };
type Doc = Src & { x: string };
type Fit = { score: number; role: string; company: string; summary: string; strengths: { req: string; ev: string }[]; gaps: string[]; pitch: string };
type Cit = { d: Src; q: string };
type Index = { docs: Doc[]; terms: string[]; alias?: string[][] };
const box = document.getElementById('ai');
if (box) {
  const api = box.dataset.api ?? '';
  const base = box.dataset.base ?? '/';
  const q = within(box);
  const log = q('[data-log]');
  const askForm = q<HTMLFormElement>('[data-ask]');
  const fitForm = q<HTMLFormElement>('[data-fit]');
  const result = q('[data-result]');
  const launch = document.querySelector<HTMLElement>('.ai-launch');
  let idx: Promise<Index> | null = null;
  let busy = false;
  const load = <T,>(f: string) => fetch(`${base}assistant/${f}`).then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject()));
  const index = () => (idx ??= load<Index>('index.json').catch((): Index => ({ docs: [], terms: [] })));
  const open = (on: boolean) => {
    if (on && box.hidden) track('chat');
    box.hidden = !on;
    if (launch) launch.hidden = on;
    if (on) setTimeout(() => void index().then(({ docs }) => docs.some((d) => d.s === 'CV' && cv(d.u))), 1500);
    if (on) (q<HTMLInputElement>('[data-pane="ask"]:not([hidden]) input') ?? q('textarea')).focus();
  };
  document.querySelectorAll('[data-ai-open]').forEach((b) => b.addEventListener('click', () => open(true)));
  q('[data-ai-close]').addEventListener('click', () => open(false));
  document.addEventListener('keydown', (e) => {
    const c = box.querySelector<HTMLElement>('.ai-card');
    if (e.key !== 'Escape' || box.hidden) return;
    c && !c.hidden ? (c.hidden = true) : open(false);
  });
  box.querySelectorAll<HTMLElement>('[data-tab]').forEach((t) =>
    t.addEventListener('click', () => {
      box.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === t)));
      box.querySelectorAll<HTMLElement>('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== t.dataset.tab));
    }),
  );
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|\W)\*(.+?)\*(?=\W|$)/g, '$1<em>$2</em>');
  // Tiny markdown: paragraphs, bullets, bold, italics.
  const md = (s: string) => {
    let html = '', list = false;
    for (const ln of s.split('\n')) {
      const li = ln.match(/^\s*[-*•]\s+(.*)/);
      if (li && !list) (html += '<ul>'), (list = true);
      if (!li && list) (html += '</ul>'), (list = false);
      if (li) html += `<li>${inline(li[1])}</li>`;
      else if (ln.trim()) html += `<p>${inline(ln)}</p>`;
    }
    return html + (list ? '</ul>' : '');
  };
  const bubble = (who: 'me' | 'ai', html = '') => {
    const el = document.createElement('div');
    el.className = `ai-msg ai-${who}`;
    if (who === 'me') el.translate = false;
    el.innerHTML = html || '<span class="ai-dots"><i></i><i></i><i></i></span>';
    log.append(el);
    log.scrollTop = log.scrollHeight;
    return el;
  };
  const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5m0-13c2-1.5 5-2 9-1.5v13c-4-.5-7 0-9 1.5m0-13v13"/></svg>';
  const row = (cls: string, html: string) => {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    log.append(el);
    return el;
  };
  // Citations: a chip per paragraph that opens a source card.
  const refs: Cit[][] = [];
  const page = (d: Src) => d.u.match(/#page=(\d+)/)?.[1];
  const label = (d: Src) => (d.s === 'CV' ? `CV${page(d) ? ` · page ${page(d)}` : ''}` : d.t.toLowerCase().includes(d.s.toLowerCase()) ? d.t : `${d.s} · ${d.t}`);
  const chip = (cs: Cit[]) => {
    const u = [...new Map(cs.map((c) => [`${c.d.u}${c.d.t}${c.q.replace(/\W/g, '')}`, c])).values()];
    if (!u.length) return '';
    refs.push(u);
    return ` <button type="button" class="ai-ref" data-ref="${refs.length - 1}">${BOOK}${esc(label(u[0].d))}${u.length > 1 ? `<b>+${u.length - 1}</b>` : ''}</button>`;
  };
  const card = document.createElement('div');
  card.className = 'ai-card';
  card.hidden = true;
  box.append(card);
  const shut = () => (card.hidden = true);
  const hover = matchMedia('(hover: hover)').matches;
  const go = (d: Src) => (d.u.startsWith('#') ? `href="${d.u}" data-go title="Go to section"` : `href="${base}${d.u}" target="_blank" rel="noopener" title="${d.u.endsWith('/') ? 'Open page' : `Open CV${page(d) ? ` at page ${page(d)}` : ''}`}"`);
  const visit = (d: Src) => {
    shut();
    if (!d.u.startsWith('#')) return void window.open(`${base}${d.u}`, '_blank', 'noopener');
    const to = document.querySelector<HTMLElement>(d.u);
    if (innerWidth < 640) open(false);
    if (to) lenis ? lenis.scrollTo(to, { offset: -80 }) : to.scrollIntoView({ behavior: 'smooth' });
  };
  // Snapshots: a scaled copy of the cited section, or the cited CV page.
  const SW = 112, SH = 80;
  const snapSite = (u: string) => {
    const el = document.querySelector<HTMLElement>(u);
    if (!el) return null;
    const c = el.cloneNode(true) as HTMLElement;
    [c, ...c.querySelectorAll('[id]')].forEach((x) => x.removeAttribute('id'));
    c.querySelectorAll('video').forEach((v) => (v.removeAttribute('autoplay'), v.removeAttribute('src'), (v.preload = 'none'), v.querySelectorAll('source').forEach((x) => x.remove())));
    c.querySelectorAll('iframe, audio, script').forEach((x) => x.remove());
    c.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
    const tone = [...(el.closest('section')?.classList ?? [])].filter((k) => /^(section-|bg-|text-)/.test(k));
    const w = el.offsetWidth || 900;
    const wrap = document.createElement('div');
    wrap.className = ['ai-snap-in', ...tone].join(' ');
    wrap.style.width = `${w}px`;
    wrap.style.scale = String(SW / w);
    wrap.inert = true;
    wrap.append(c);
    return wrap;
  };
  // PDF.js (lazy chunk) draws each cited CV page once per visit.
  const PDF = () => Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')]);
  type Line = { x: number; y: number; w: number; h: number; t: string };
  let pdf: Promise<any> | null = null;
  const pages = new Map<number, Promise<{ c: HTMLCanvasElement; ls: Line[] }>>();
  const cv = (u: string) =>
    (pdf ??= (async () => {
      const [lib, w] = await PDF();
      lib.GlobalWorkerOptions.workerSrc = w.default;
      return lib.getDocument({ url: new URL(`${base}${u.split('#')[0]}`, location.href).href }).promise;
    })().catch(() => (pdf = null)));
  const cvPage = (u: string, n: number) => {
    if (!pages.has(n))
      pages.set(n, (async () => {
        const p = await (await cv(u)).getPage(n);
        const v = p.getViewport({ scale: (SW * 3) / p.getViewport({ scale: 1 }).width });
        const c = Object.assign(document.createElement('canvas'), { width: v.width, height: v.height });
        await p.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: v }).promise;
        const ls = (await p.getTextContent()).items
          .filter((i: any) => i.str?.trim())
          .map((i: any) => {
            const [x, y] = v.convertToViewportPoint(i.transform[4], i.transform[5]);
            return { x, y: y - i.height * v.scale, w: i.width * v.scale, h: i.height * v.scale, t: i.str };
          });
        return { c, ls };
      })().catch((e) => (pages.delete(n), Promise.reject(e))));
    return pages.get(n)!;
  };
  // The part of the page around the quote, with the quoted lines highlighted.
  const snapCv = async (c: Cit) => {
    const { c: src, ls } = await cvPage(c.d.u, +(page(c.d) ?? 1));
    const qw = new Set(tok(c.q));
    const hit = ls.filter((l) => {
      const t = tok(l.t);
      return t.length >= 2 && t.filter((x) => qw.has(x)).length / t.length >= 0.6;
    });
    const out = Object.assign(document.createElement('canvas'), { width: src.width, height: Math.round((src.width * SH) / SW) });
    const cy = hit.length ? hit.reduce((a, l) => a + l.y + l.h / 2, 0) / hit.length : out.height / 2;
    const sy = Math.max(0, Math.min(cy - out.height / 2, src.height - out.height));
    const g = out.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, out.width, out.height);
    g.drawImage(src, 0, sy, out.width, out.height, 0, 0, out.width, out.height);
    g.fillStyle = 'rgba(255, 200, 0, 0.38)';
    hit.forEach((l) => g.fillRect(l.x - 1, l.y - sy - 1, l.w + 2, l.h + 2));
    return out;
  };
  const snap = (c: Cit): Promise<HTMLElement | null> =>
    c.d.u.startsWith('#') ? Promise.resolve(snapSite(c.d.u)) : c.d.u.endsWith('/') ? Promise.resolve(null) : snapCv(c).catch((e) => (console.warn('CV snapshot failed', e), null));
  const show = (b: HTMLElement) => {
    const cs = refs[+b.dataset.ref!];
    card.dataset.ref = b.dataset.ref;
    card.innerHTML = cs
      .map((c) => `<a ${go(c.d)}><div><p><b>${esc(c.d.s === 'CV' ? 'CV' : c.d.t)}</b><small>${esc(c.d.s === 'CV' ? `page ${page(c.d) ?? ''}` : c.d.s)} →</small></p>${c.q ? `<q>${esc(c.q)}</q>` : ''}</div><span class="ai-snap" aria-hidden="true"></span></a>`)
      .join('');
    card.querySelectorAll<HTMLElement>('.ai-snap').forEach((s, i) =>
      void snap(cs[i]).then((n) => (n ? s.append(n) : s.remove())),
    );
    card.hidden = false;
    const r = b.getBoundingClientRect(), o = box.getBoundingClientRect();
    const w = Math.min(380, o.width - 24);
    card.style.width = `${w}px`;
    card.style.left = `${Math.max(12, Math.min(r.left - o.left, o.width - w - 12))}px`;
    const below = r.bottom - o.top + 6;
    card.style.top = `${below + card.offsetHeight > o.height - 8 ? Math.max(8, r.top - o.top - card.offsetHeight - 6) : below}px`;
  };
  // Hover shows the card and a click opens the source; on touch a tap shows it.
  let timer = 0;
  const later = (f: () => void, ms: number) => (clearTimeout(timer), (timer = window.setTimeout(f, ms)));
  box.addEventListener('mouseover', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.ai-ref');
    if (b && hover) later(() => show(b), 120);
    else if (card.contains(e.target as Node)) clearTimeout(timer);
  });
  box.addEventListener('mouseout', (e) => {
    const t = e.target as HTMLElement;
    if (hover && (t.closest('.ai-ref') || card.contains(t)) && !card.contains(e.relatedTarget as Node)) later(shut, 250);
  });
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const b = t.closest<HTMLElement>('.ai-ref');
    const a = t.closest<HTMLAnchorElement>('a[data-go]');
    if (a) return void (e.preventDefault(), visit({ t: '', s: '', u: a.hash }));
    if (!b) return void (card.contains(t) || shut());
    if (hover) return visit(refs[+b.dataset.ref!][0].d);
    card.hidden || card.dataset.ref !== b.dataset.ref ? show(b) : shut();
  });
  document.addEventListener('click', (e) => box.contains(e.target as Node) || shut());
  box.addEventListener('scroll', (e) => e.target === card || shut(), true);
  const sents = (d: Doc) => d.x.split(/(?<=[.!?;])\s+/).filter((x) => x.length > 20);
  // Cuts long lines to the n words that match best.
  const clip = (q: string, w: Set<string>, n = 30) => {
    const ws = q.split(/\s+/);
    if (ws.length <= n + 5) return q;
    const hit = ws.map((x) => +tok(x).some((t) => w.has(t)));
    let at = 0, top = -1;
    for (let i = 0; i + n <= ws.length; i++) {
      const c = hit.slice(i, i + n).reduce((a, b) => a + b, 0);
      if (c > top) (top = c), (at = i);
    }
    return `${at ? '…' : ''}${ws.slice(at, at + n).join(' ')}${at + n < ws.length ? '…' : ''}`;
  };
  // Own sources (pref) cite on one shared word; extra sources must add enough new words.
  const match = (text: string, docs: Doc[], pref: Src[] = []): Cit[] => {
    const w = new Set(tok(text).filter((x) => x.length > 2));
    const own = docs.filter((d) => pref.some((p) => p.u === d.u && p.t === d.t));
    if (own.length) docs = own;
    if (w.size < (own.length ? 1 : 3)) return [];
    const hits = docs
      .map((d) => {
        const best = sents(d).map((q) => ({ q, m: new Set(tok(q).filter((x) => w.has(x))) })).sort((a, b) => b.m.size - a.m.size)[0];
        const m = best?.m ?? new Set<string>();
        return { d, q: best?.q ?? '', m, n: m.size * (d.s === 'CV' ? 0.9 : 1) };
      })
      .filter((h) => h.n >= (own.length ? 0.9 : Math.max(2, w.size * 0.25)))
      .sort((a, b) => b.n - a.n);
    const cov = new Set<string>(), ids = new Set<string>();
    const keep = own.length
      ? hits.filter((h) => {
          const add = [...h.m].filter((x) => !cov.has(x));
          if (ids.has(h.d.u + h.d.t) || (cov.size && add.length < Math.max(2, hits[0].m.size / 4))) return false;
          add.forEach((x) => cov.add(x));
          return ids.add(h.d.u + h.d.t);
        })
      : hits.filter((h) => h.n >= hits[0].n * 0.75);
    return keep.map(({ d, q }) => ({ d, q: clip(q, w) }));
  };
  const cites = async (el: HTMLElement, pref: Src[] = []) => {
    const { docs } = await index();
    let any = false;
    el.querySelectorAll<HTMLElement>('p, li').forEach((b) => {
      if (/:\s*$/.test(b.textContent ?? '')) return; // intro line of a list
      const c = chip(match(b.textContent ?? '', docs, pref));
      if (c) (b.insertAdjacentHTML('beforeend', c), (any = true));
    });
    const last = [...el.querySelectorAll<HTMLElement>('p, li')].pop();
    if (!any && last && pref.length) last.insertAdjacentHTML('beforeend', chip(match(el.textContent ?? '', docs, pref)));
  };
  // "Not mentioned" answers get no chip.
  const NOPE = /\b(do(es)?n['’]t|do(es)? not) (know|mention)\b|\bno information\b|\bnot mentioned\b/i;
  // A follow-up on using a listed skill is a dead end unless a project or job mentions it.
  const dead = (n: string, docs: Doc[]) => {
    if (!/\b(use[sd]?|using|built with)\b/i.test(n)) return false;
    const text = (s: string) => docs.filter((d) => s.includes(d.s)).map((d) => d.x.toLowerCase()).join(' ');
    const has = (t: string, w: string) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\#]/g, '\\$&')}($|[^a-z0-9+#])`).test(t);
    const skills = text('Capabilities').split(/[:,.]\s*/).map((x) => x.trim()).filter((x) => x.length > 1);
    const q = n.toLowerCase(), work = text('Projects Experience');
    return skills.some((k) => has(q, k) && !has(work, k));
  };
  // Contact follow-ups only after a contact question.
  const CONTACT = /\b(e-?mail|phone|linkedin|github (profile|account|username)|contact|reach (him|out)|location|located|based|lives?|address)\b/i;
  const extras = (next: string[] = [], live = false) => {
    if (next.length) row('ai-next', next.map((n) => `<button type="button" class="ai-starter">${esc(n)}</button>`).join('')).translate = !live;
    log.scrollTop = log.scrollHeight;
  };
  // Answers end with ">>> q1 | q2 | q3" follow-ups.
  const split = (a: string) => {
    const i = a.indexOf('>>>');
    if (i < 0) return { body: a.replace(/\n?>{1,2}\s*$/, ''), next: [] };
    return { body: a.slice(0, i), next: a.slice(i + 3).split('|').map((x) => x.replace(/^[\s>]+/, '').trim()).filter(Boolean).slice(0, 3) };
  };
  log.addEventListener('click', (e) => {
    const f = (e.target as HTMLElement).closest<HTMLButtonElement>('.ai-next button, [data-list] button');
    if (f) ask(f.textContent ?? '');
  });
  // Offline search (BM25).
  const STOP = new Set('a an and are as at be about can did do does for from has have he his how i in is it me of on or tell the to was what when where which who why with you your falgun him know work worked working job role'.split(' '));
  const tok = (s: string) => (s.toLowerCase().match(/[a-z0-9][a-z0-9+#]*/g) ?? []).filter((w) => !STOP.has(w));
  const search = (query: string, docs: Doc[], k = 3) => {
    const toks = docs.map((d) => tok(`${d.t} ${d.x}`));
    const titles = docs.map((d) => tok(d.t));
    const avg = toks.reduce((n, t) => n + t.length, 0) / (toks.length || 1);
    const df = (w: string) => toks.filter((t) => t.includes(w)).length;
    const qs = [...new Set(tok(query))].map((w) => [w, Math.log(1 + (docs.length - df(w) + 0.5) / (df(w) + 0.5))] as const);
    return docs
      .map((d, i) => {
        const score = qs.reduce((s, [w, idf]) => {
          const f = toks[i].filter((x) => x === w).length;
          const bm = f ? (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * toks[i].length) / avg)) : 0;
          return s + bm + (titles[i].includes(w) ? idf * 2 : 0);
        }, 0);
        return { d, score };
      })
      .sort((a, b) => b.score - a.score)
      .filter((r, _, all) => r.score > 0 && r.score >= all[0].score * 0.5)
      .slice(0, k)
      .map((r) => r.d);
  };
  // Stored sentences closest in meaning to the question (in-browser model); empty if it cannot load.
  const nearest = async (query: string, docs: Doc[]) => {
    const m = await model();
    if (!m) return [];
    const [qv] = await m.emb([query]);
    const ranked = m.vs.map((v, j) => ({ j, s: v.reduce((a, y, z) => a + y * qv[z], 0) })).sort((a, b) => b.s - a.s);
    if (!ranked.length || ranked[0].s < SEM_MIN) return [];
    const seen = new Set<number>();
    return ranked
      .filter((r) => r.s >= ranked[0].s - SEM_GAP && !seen.has(m.sv.s[r.j][0]) && seen.add(m.sv.s[r.j][0]))
      .slice(0, 3)
      .map((r) => ({ d: docs[m.sv.s[r.j][0]], x: m.sv.s[r.j][1] }));
  };
  const offline = async (query: string, el: HTMLElement) => {
    const { docs } = await index();
    const near = await nearest(query, docs);
    const hits = search(query, docs, 6);
    const qt = new Set(tok(query));
    const cut = (s: string) => (s.length > 240 ? `${s.slice(0, 240).replace(/\s\S*$/, '')}…` : s);
    const tidy = (s: string, d: Doc) =>
      d.s === 'CV' ? s.replace(/^(CV\s+)?(Falgun Kumar Sinha\s+)?((Summary|Experience|Education|Skills|Projects|Certifications|Languages|Personal details)\s+)*/i, '') : s;
    const best = (d: Doc) => {
      const ss = d.x.split(/(?<=[.!?;])\s+/);
      const n = ss.map((s) => tok(s).filter((w) => qt.has(w)).length);
      return tidy(ss[n.indexOf(Math.max(...n))], d);
    };
    const same = (a: string, b: string) => {
      const x = new Set(tok(a)), y = new Set(tok(b));
      return [...x].filter((w) => y.has(w)).length / Math.min(x.size, y.size || 1) >= 0.7;
    };
    // Site text first, so a repeating CV line is dropped.
    const shown: { d: Doc; x: string; i: number }[] = [];
    for (const d of [...hits.filter((d) => d.s !== 'CV'), ...hits.filter((d) => d.s === 'CV')]) {
      const x = best(d);
      if (!shown.some((o) => same(o.x, x))) shown.push({ d, x, i: hits.indexOf(d) });
    }
    const top = near.length ? near : shown.sort((a, b) => a.i - b.i).slice(0, 3);
    el.innerHTML = top.length
      ? `<p class="ai-note">The AI is resting (it has a small daily limit), so here is what my site says:</p><ul>${top.map((o) => `<li>${esc(cut(o.x))}${chip([{ d: o.d, q: cut(o.x) }, ...match(o.x, docs).filter((c) => c.d !== o.d)])}</li>`).join('')}</ul>`
      : `<p class="ai-note">The AI is resting right now and I couldn't find that on the site. Try other words, or reach me through the contact form.</p>`;
    log.scrollTop = log.scrollHeight;
  };
  async function* events(body: ReadableStream<Uint8Array>) {
    const r = body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const { done, value } = await r.read();
      if (done) return;
      const parts = (buf += dec.decode(value, { stream: true })).split('\n\n');
      buf = parts.pop()!;
      for (const p of parts) if (p.startsWith('data: ')) yield JSON.parse(p.slice(6));
    }
  }
  // Last 3 live turns, so the server can resolve "how did he use it?".
  type Turn = { q: string; a: string };
  let turns: Turn[] = [];
  const ask = async (text: string) => {
    if (busy || !text.trim()) return;
    busy = true;
    started();
    track('ask', text);
    bubble('me', esc(text));
    const el = bubble('ai');
    el.translate = false;
    let a = '';
    try {
      if (!api) throw 0;
      const lang = document.documentElement.lang || 'en';
      const r = await fetch(`${api}/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: text, lang, turns }) });
      if (!r.ok || !r.body) throw 0;
      let src: Src[] = [], asked = text;
      for await (const e of events(r.body)) {
        if (e.t === 'q') asked = e.v;
        else if (e.t === 'src') src = e.v;
        else if (e.t === 'd') (a += e.v), (el.innerHTML = md(split(a).body)), (log.scrollTop = log.scrollHeight);
        else if (e.t === 'err' && !a) throw 0;
      }
      if (!a) throw 0;
      const { body, next } = split(a), lead = body.split(/(?<=[.!?])\s/)[0];
      turns = [...turns, { q: asked, a: body.slice(0, 600) }].slice(-3);
      if (!NOPE.test(lead) || /\b(but|although|though|however)\b/i.test(lead)) await cites(el, src);
      const { docs } = await index();
      extras(next.filter((n) => (CONTACT.test(text) || !CONTACT.test(n)) && !dead(n, docs)), true);
    } catch {
      if (!a) (el.translate = true), await offline(text, el);
    }
    log.scrollTop = log.scrollHeight;
    busy = false;
  };
  const input = askForm.elements.namedItem('q') as HTMLInputElement;
  const send = askForm.querySelector('button')!;
  input.addEventListener('input', () => (send.disabled = !input.value.trim()));
  askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
    input.value = '';
    send.disabled = true;
  });
  const intro = q('[data-starters]');
  const reset = q<HTMLButtonElement>('[data-reset]');
  const started = () => {
    intro.hidden = true;
    reset.hidden = false;
    input.placeholder = 'Ask a follow-up…';
  };
  reset.addEventListener('click', () => {
    if (busy) return;
    turns = [];
    log.replaceChildren(intro);
    intro.hidden = false;
    reset.hidden = true;
    input.value = '';
    input.placeholder = 'Ask a question…';
    send.disabled = true;
    input.focus();
  });
  const STARTERS = ['How does Falgun use AI to run product delivery?', "What's his fintech and digital retailing experience?", 'Tell me about the product he owns.', 'Has Falgun led teams?'];
  q('[data-list]').append(...STARTERS.map((t) => Object.assign(document.createElement('button'), { type: 'button', className: 'ai-starter', textContent: t })));
  const list = (title: string, items: string[]) =>
    items.length ? `<h4>${title}</h4><ul>${items.join('')}</ul>` : '';
  const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 12.5 4 4 8-9"/></svg>';
  const BANG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3.5 11.8 9 17 11l-5.2 2L10 18.5 8.2 13 3 11l5.2-2zM18 3v4M16 5h4M18.5 16v3M17 17.5h3"/></svg>';
  const showFit = async (f: Fit) => {
    const { docs } = await index();
    const tone = f.score >= 80 ? 'good' : f.score >= 70 ? 'ok' : 'low';
    const head = [f.role, f.company].filter(Boolean).map(esc).join(' · ');
    const item = (icon: string, t: string, sub = '') => `<li><i>${icon}</i><div><p>${esc(t)}</p>${sub ? `<small>${esc(sub)}${chip(match(sub, docs))}</small>` : ''}</div></li>`;
    result.innerHTML = `
      <div class="ai-score ai-${tone}"><p><b>${Math.round(f.score)}</b><span>/100</span></p><small>Fit score</small></div>
      ${head ? `<p class="mt-3 font-semibold">${head}</p>` : ''}
      <p class="mt-2 text-sm leading-relaxed">${esc(f.summary)}</p>
      <div class="ai-fit ai-rows">
        ${list('Where Falgun fits', f.strengths.map((s) => item(TICK, s.req, s.ev))).replace('<ul>', '<ul class="ai-yes">')}
        ${list('Gaps to discuss', f.gaps.map((g) => item(BANG, g))).replace('<ul>', '<ul class="ai-no">')}
        <div class="ai-pitch"><h4>${STAR}Falgun's pitch</h4><p>${esc(f.pitch)}</p></div>
      </div>`;
  };
  const SAMPLE = `AI Product Manager - AI Solutions

We are hiring an AI Product Manager to own the roadmap for our LLM-powered features used by thousands of internal and customer-facing teams. You'll define the strategy for agentic workflows, partner closely with ML and platform engineering, and translate ambiguous problems into shipped products.

Requirements:
- PhD or Master's degree in AI, Data Science, Computer Science, Mathematics or equivalent
- Minimum 5 years in product management, including AI/ML or data-driven products
- Proven track record taking 0 to 1 products from discovery to production
- Strong cross-functional leadership across engineering, design, and operations
- Comfort with experimentation, metrics, and evaluation of model quality
- Excellent written communication and executive stakeholder management
- Agile/SAFe certifications are nice to have`;
  // Offline fit: key words and phrases of the job, searched in my content.
  const FILL = new Set('experience team teams work working ability strong years year role looking hiring requirements required nice have including skills will our are the and for with this that from use using new plus preferred minimum proven track record excellent written own across partner closely translate into thousands used features products problems such must etc per all any who can able well high level based related field equivalent comfort internal customer facing ambiguous shipped define taking hands knowledge familiarity solid deep proficiency proficient fluent demonstrated'.split(' '));
  const PREF = /nice[- ]to[- ]have|preferred|bonus|a plus|good to have|desired|optional/i;
  const TF = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.0/+esm';
  const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ed|es|s|ic|al|ion|ly)$/, '') : w);
  const clean = (t: string) => ` ${t.toLowerCase().replace(/[^a-z0-9+# ]+/g, ' ').replace(/ +/g, ' ')} `;
  const re = (v: string) => new RegExp(`(^|[^a-z0-9])${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es)?($|[^a-z0-9])`, 'i');
  const sub = (a: string, b: string) => a.length > 3 && b.includes(a) && a.length / b.length >= 0.75;
  const snip = (x: string, at = 0) => {
    const a = Math.max(0, at - 70);
    return `${a ? '…' : ''}${x.slice(a, at + 90).trim()}${at + 90 < x.length ? '…' : ''}`;
  };
  const keys = (jd: string) => {
    const n = new Map<string, boolean>();
    let sec = false;
    for (const line of jd.split(/\r?\n/)) {
      if (PREF.test(line)) sec ||= line.length < 40 || line.endsWith(':');
      const p = sec || PREF.test(line);
      const ok = (w = '') => w && !STOP.has(w) && !FILL.has(w);
      const add = (k: string) => n.set(k, (n.get(k) ?? true) && p);
      for (const seg of line.split(/[,;:()/|.•]|\s-\s/)) {
        const ws = (seg.match(/[A-Za-z][A-Za-z0-9+#]*/g) ?? []).filter((w) => w.length > 2 || w === w.toUpperCase()).map((w) => w.toLowerCase());
        ws.forEach((w, i) => {
          if (ok(w)) add(w);
          if (ok(w) && ok(ws[i + 1])) add(`${w} ${ws[i + 1]}`);
        });
      }
    }
    return [...n].map(([k, pref]) => ({ k, pref }));
  };
  type SV = { k: number; n: number; s: [number, string][]; v: string; model?: string; pool?: 'cls' | 'mean' };
  type Sem = { emb: (t: string[]) => Promise<Float32Array[]>; vs: Float32Array[]; sv: SV };
  let sem: Promise<Sem | null> | null = null;
  const unit = (v: Float32Array) => v.map((x) => x / Math.hypot(...v));
  const model = () =>
    (sem ??= (async () => {
      const [tf, sv] = await Promise.all([import(/* @vite-ignore */ TF), load<SV>('sents.json')]);
      const pipe = await tf.pipeline('feature-extraction', sv.model ?? 'Xenova/bge-base-en-v1.5', { dtype: 'q8' });
      const raw = new Int8Array(Uint8Array.from(atob(sv.v), (c) => c.charCodeAt(0)).buffer);
      const vs = sv.s.map((_, i) => unit(Float32Array.from(raw.subarray(i * sv.n, (i + 1) * sv.n), (x) => x / sv.k)));
      const emb = async (t: string[]) => {
        const o = await pipe(t, { pooling: sv.pool ?? 'cls', normalize: true });
        return t.map((_, i) => o.data.slice(i * sv.n, (i + 1) * sv.n) as Float32Array);
      };
      return { emb, vs, sv };
    })().catch(() => null));
  type Req = { r: string; pref: boolean; tone: 'yes' | 'part' | 'no'; q?: string; d?: Doc; note?: string; hard?: boolean; sk?: string[] };
  const SIM_YES = 0.8, SIM_PART = 0.7;
  const SEM_MIN = 0.55, SEM_GAP = 0.06;
  const BUL = /^\s*([-•*·]|\d+[.)])\s+/;
  const LV = 'A1 A2 B1 B2 C1 C2'.split(' ');
  const yrs = (s: string) => Math.max(0, ...[...s.matchAll(/(\d+)\+?\s*years?/gi)].map((m) => +m[1]));
  const lang = (s: string) => s.match(/\b(english|german|french|spanish|hindi|dutch|italian)\b[^.\n]{0,20}?\b([abc][12])\b/i);
  const PART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';
  const reqLines = (jd: string) => {
    const ls = jd.split(/\r?\n/);
    const bul = ls.filter((l) => BUL.test(l)).length >= 2;
    let sec = false;
    return (bul ? ls : jd.split(/(?<=[.!?])\s+|\n/))
      .flatMap((l) => {
        if (PREF.test(l)) sec ||= l.length < 40 || /:\s*$/.test(l);
        if (bul && !BUL.test(l)) return [];
        const r = l.replace(BUL, '').trim();
        return r.length > 12 ? [{ r, pref: sec || PREF.test(l) }] : [];
      })
      .slice(0, 15);
  };
  const showOffline = async (jd: string) => {
    const { docs, alias = [] } = await index();
    const am = new Map<string, string[]>();
    alias.forEach((g) => g.forEach((x) => am.set(x, g)));
    const sx = docs.flatMap((d) => d.x.split(/(?<=[.!?;])\s+/).filter((x) => x.length > 20).map((x) => ({ x, s: d.s, d })));
    const all = sx.map((t) => t.x).join(' ');
    const vocab = [...new Set(sx.flatMap((t) => clean(t.x).split(' ')).filter((w) => w.length > 4))];
    const groups = docs.flatMap((d) => (d.s === 'Capabilities' ? d.x.split(/(?<=\.)\s+/) : (d.x.match(/Skills: [^.]+/g) ?? [])));
    const items = groups.flatMap((c) => c.replace(/^[^:]+:\s*/, '').replace(/\.$/, '').split(/,\s*/));
    const skills = [...new Set(items.map((x) => x.trim()).filter((x) => x.length > 1))];
    const exp = sx.filter((t) => t.s !== 'Capabilities' && t.s !== 'CV' && !/^Skills:/.test(t.x));
    const quote = (x: string, r?: RegExp) => snip(x, r ? Math.max(0, x.search(r)) : 0);
    const rows: Req[] = reqLines(jd).map(({ r, pref }) => {
      const ks = keys(r.replace(/\b0\s*(to|→|->|-|–)\s*1\b/gi, 'zero-to-one')).map((x) => x.k);
      const uni = ks.filter((k) => !k.includes(' '));
      const pats = new Map(ks.map((k) => [k, [k, ...(am.get(k) ?? [])].map(re)]));
      const hit = (k: string, x: string) => pats.get(k)!.some((p) => p.test(x));
      const got = uni.filter((k) => sx.some((t) => hit(k, t.x)));
      const near = uni.filter((k) => {
        if (got.includes(k)) return false;
        const c = vocab.find((c) => c !== k && (sub(stem(k), c) || sub(stem(c), k)));
        return !!c && sx.some((t) => re(c).test(t.x));
      });
      const cov = got.length / Math.max(1, uni.length);
      const score = (x: string) => ks.reduce((a, k) => a + (hit(k, x) ? (k.includes(' ') ? 2 : 1) : 0), 0);
      const close = (x: string) => {
        const ws = clean(x).trim().split(' ');
        const at = uni.map((k) => ws.findIndex((w) => w === k || stem(w) === stem(k))).filter((i) => i >= 0).sort((a, b) => a - b);
        return at.some((v, i) => i && v - at[i - 1] <= 4) ? 1 : 0;
      };
      const best = exp.map((t) => ({ t, n: score(t.x) && score(t.x) + close(t.x) })).sort((a, b) => b.n - a.n)[0];
      const big = ks.filter((k) => k.length > 3);
      const skScore = (x: string) => big.reduce((a, k) => a + (hit(k, x) ? (k.includes(' ') ? 2 : 1) : 0), 0) + (ks.some((k) => clean(x).trim() === k) ? 2 : 0);
      const ranked = /\b(degree|phd|master|bachelor)/i.test(r) ? [] : skills.map((x) => ({ x, n: skScore(x) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
      const sk = ranked.filter((x) => x.n > ranked[0].n / 2).slice(0, 3).map((x) => x.x);
      const row: Req = { r, pref, tone: cov >= 0.6 ? 'yes' : cov + near.length / Math.max(1, uni.length) / 2 >= 0.3 ? 'part' : 'no' };
      if (row.tone !== 'no') row.sk = sk;
      if (best?.n && (best.n > 1 || !sk.length) && row.tone !== 'no') Object.assign(row, { q: quote(best.t.x, pats.get(ks.find((k) => hit(k, best.t.x))!)?.[0]), d: best.t.d });
      // Hard checks: years, language level, PhD.
      const y = yrs(r);
      const ys = y ? sx.filter((t) => yrs(t.x) && score(t.x)).sort((a, b) => score(b.x) - score(a.x) || yrs(b.x) - yrs(a.x))[0] : undefined;
      const m = lang(r);
      if (ys) Object.assign(row, { tone: yrs(ys.x) < y ? 'no' : 'yes', q: quote(ys.x), d: ys.d, note: yrs(ys.x) < y ? `${yrs(ys.x)} years shown` : '', hard: true });
      if (m) {
        const t = sx.find((t) => new RegExp(`${m[1]}:?\\s*[ABC][12]`, 'i').test(t.x));
        const pl = t?.x.match(new RegExp(`${m[1]}:?\\s*([ABC][12])`, 'i'))?.[1] ?? '';
        const low = LV.indexOf(pl.toUpperCase()) < LV.indexOf(m[2].toUpperCase());
        Object.assign(row, t ? { tone: low ? 'no' : 'yes', q: quote(t.x, new RegExp(m[1], 'i')), d: t.d, note: low ? `${m[1]}: ${pl}` : '' } : { tone: 'no' }, { hard: true });
      }
      if (/\b(phd|doctorate)\b/i.test(r) && !/\bmaster/i.test(r) && !/\b(phd|doctor)/i.test(all)) {
        const t = sx.find((t) => /\bmaster,/i.test(t.x)) ?? sx.find((t) => /\bmaster\b/i.test(t.x));
        Object.assign(row, { tone: 'no', q: t ? quote(t.x, /master/i) : '', d: t?.d, note: 'highest degree is a Master', hard: true });
      }
      if (row.hard) row.sk = [];
      return row;
    });
    const skSrc = (k: string): Cit[] => docs.filter((d) => d.x.includes(k)).map((d) => ({ d, q: clip(sents(d).find((x) => x.includes(k)) ?? k, new Set(tok(k))) }));
    const item = (x: Req, icon: string) => {
      const ec: Cit[] = x.q && x.d ? [{ d: x.d, q: x.q }, ...match(x.q, docs).filter((c) => c.d !== x.d)] : [];
      const sk = x.sk?.length ? `<small>${x.sk.map(esc).join(', ')}${chip(x.sk.flatMap(skSrc))}</small>` : '';
      const ev = x.q ? `<small>${x.note ? `<b>${esc(x.note)}</b> · ` : ''}“${esc(x.q)}”${chip(ec)}</small>` : '';
      return `<li><i>${icon}</i><div><p>${esc(x.r)}${x.pref ? ' <span class="ai-pref">(preferred)</span>' : ''}</p>${sk}${ev}</div></li>`;
    };
    const draw = (note = '') => {
      const g = (t: Req['tone']) => rows.filter((x) => x.tone === t);
      result.innerHTML = `
        <p class="ai-note">The AI is resting (small daily limit), so this is a search of my CV and portfolio instead.</p>
        <div class="ai-fit ai-rows">
          ${list(`Shown in my profile (${g('yes').length})`, g('yes').map((x) => item(x, TICK))).replace('<ul>', '<ul class="ai-yes">')}
          ${list(`Partly shown (${g('part').length})`, g('part').map((x) => item(x, PART))).replace('<ul>', '<ul class="ai-part">')}
          ${list(`Not shown (${g('no').length})`, g('no').map((x) => item({ ...x, q: x.note ? x.q : '', sk: [] }, BANG))).replace('<ul>', '<ul class="ai-no">')}
          ${rows.length ? '' : '<p class="text-sm">No requirements found in this text.</p>'}
          ${note ? `<p class="ai-note mt-4">${note}</p>` : ''}
        </div>`;
    };
    const n = (t: Req['tone']) => rows.filter((x) => x.tone === t).length;
    track('fit', `${jd.split('\n')[0].trim().slice(0, 80)} · offline · ${n('yes')} shown, ${n('part')} partly, ${n('no')} not shown`);
    const soft = rows.filter((x) => !x.hard && x.tone !== 'yes');
    draw(soft.length ? 'Checking similar meanings with an in-browser model (about 110 MB, downloaded once)…' : '');
    if (!soft.length) return;
    void (async () => {
      const m = await model();
      if (!m) return draw();
      const vs = await m.emb(soft.map((x) => x.r));
      soft.forEach((x, i) => {
        let best = -1, sim = 0;
        m.vs.forEach((v, j) => {
          const d = v.reduce((a, y, z) => a + y * vs[i][z], 0);
          if (d > sim) (sim = d), (best = j);
        });
        const [di, t] = m.sv.s[best];
        const up = x.tone === 'no' ? sim >= SIM_PART : sim >= SIM_YES;
        if (up) Object.assign(x, { tone: x.tone === 'no' ? 'part' : 'yes', q: snip(t), d: docs[di] });
      });
      draw();
    })();
  };
  const jdBox = fitForm.elements.namedItem('jd') as HTMLTextAreaElement;
  const btn = q<HTMLButtonElement>('[data-go]');
  jdBox.addEventListener('input', () => (btn.disabled = !jdBox.value.trim()));
  q('[data-sample]').addEventListener('click', () => {
    jdBox.value = SAMPLE;
    btn.disabled = false;
    jdBox.focus();
    jdBox.setSelectionRange(0, 0);
    jdBox.scrollTop = 0;
  });
  fitForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const jd = jdBox.value.trim();
    if (jd.length < 80) return void (result.innerHTML = '<p class="ai-note">Please paste the full job description (at least a few sentences).</p>');
    btn.disabled = true;
    btn.lastElementChild!.textContent = 'Analysing…';
    result.innerHTML = '<span class="ai-dots"><i></i><i></i><i></i></span>';
    try {
      if (!api) throw 0;
      const r = await fetch(`${api}/fit`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jd }) });
      if (!r.ok) throw 0;
      const f: Fit = await r.json();
      await showFit(f);
      track('fit', `${[f.role, f.company].filter(Boolean).join(' · ') || 'Untitled role'} · score ${Math.round(f.score)}/100`);
    } catch {
      await showOffline(jd);
    }
    btn.disabled = false;
    btn.lastElementChild!.textContent = 'Analyse Fit';
  });
}
