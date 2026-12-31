// Anonymous visit beacons to the Worker's /t, sent only after the visitor allowed statistics; the ID lives only for this page load.
// ?notrack opts a browser out (remembered), ?track opts it back in. Off on localhost.

import { consent } from './consent';

type Ev = { k: string; d?: string; n?: number };

// Records an event from other scripts.
export const track = (k: string, d = '') => dispatchEvent(new CustomEvent<Ev>('track', { detail: { k, d } }));

const api = (import.meta.env.PUBLIC_STATS_URL ?? '').replace(/\/$/, '');
const opt = new URLSearchParams(location.search);
try {
  if (opt.has('notrack')) localStorage.setItem('notrack', '1');
  if (opt.has('track')) localStorage.removeItem('notrack');
} catch {}
const off = (() => {
  try {
    return localStorage.getItem('notrack') === '1';
  } catch {
    return false;
  }
})();
if (api && !off && !navigator.webdriver && !/^(localhost|127\.)/.test(location.hostname)) {
  const sid = crypto.randomUUID().replace(/-/g, '').slice(0, 24);
  const ua = navigator.userAgent;
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Win/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const browser = /LinkedInApp/.test(ua) ? 'LinkedIn app' : /Edg\//.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
  const p = new URLSearchParams(location.search);
  const tag = (p.get('utm_source') || p.get('ref') || '').replace(/[^\w.-]/g, '').slice(0, 40);
  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  };
  const v = {
    device: innerWidth < 768 ? 'Mobile' : innerWidth < 1024 ? 'Tablet' : 'Desktop',
    os,
    browser,
    lang: navigator.language,
    screen: `${screen.width}×${screen.height}`,
    ref: tag ? `tag: ${tag}` : host(document.referrer) || (browser === 'LinkedIn app' ? 'LinkedIn app' : 'Direct'),
    page: location.host + location.pathname,
  };

  let q: Ev[] = [];
  let active = 0, depth = 0, seen = Date.now();
  const secs = new Map<string, number>();
  const flush = () => {
    if (consent()?.stats !== true) {
      q = [];
      secs.clear();
      return;
    }
    const ev = [...q, ...[...secs].map(([d, n]) => ({ k: 'sec', d, n }))];
    q = [];
    secs.clear();
    navigator.sendBeacon(`${api}/t`, JSON.stringify({ sid, v, a: active, s: depth, ev }));
  };
  addEventListener('track', (e) => q.push((e as CustomEvent<Ev>).detail));

  // Active: tab visible and input within the last minute.
  ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach((t) => addEventListener(t, () => (seen = Date.now()), { passive: true }));
  const parts = [...document.querySelectorAll<HTMLElement>('main > section[id]')];
  setInterval(() => {
    if (document.hidden || Date.now() - seen > 60e3) return;
    active++;
    const mid = innerHeight / 2;
    const s = parts.find((x) => {
      const r = x.getBoundingClientRect();
      return r.top <= mid && r.bottom >= mid;
    });
    if (s) secs.set(s.id, (secs.get(s.id) ?? 0) + 1);
  }, 1000);
  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight;
    depth = Math.max(depth, Math.min(100, Math.round(((scrollY + innerHeight) / h) * 100)));
  }, { passive: true });

  // Clicks outside the assistant (it reports its own).
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('a, button');
    if (!el || el.closest('#ai, form')) return;
    const a = el instanceof HTMLAnchorElement ? el : null;
    const text = (el.dataset.track || el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const href = a?.getAttribute('href') ?? '';
    const d = /\.pdf/i.test(href) ? (/cv/i.test(text) ? text : `${text} (CV)`) : href.startsWith('mailto:') ? 'Email' : href.startsWith('#') ? `Nav: ${text}` : a && host(a.href) !== location.hostname ? `${text} (${host(a.href)})` : text;
    if (d) q.push({ k: 'click', d });
  }, true);

  setTimeout(flush, 1500);
  setInterval(() => (q.length || secs.size) && flush(), 15e3);
  addEventListener('visibilitychange', () => document.hidden && flush());
  addEventListener('pagehide', flush);
}
