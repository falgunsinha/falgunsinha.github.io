// /t: collects visit beacons.
import type { Env } from './index';
import { BOT, cut, type Hit } from './common';

async function hash(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
}

export async function collect(body: string, req: Request, env: Env) {
  const ua = req.headers.get('user-agent') ?? '';
  const b = JSON.parse(body.slice(0, 20000)) as Hit;
  if (BOT.test(ua) || !/^[a-z0-9]{12,32}$/.test(b.sid ?? '')) return;
  const now = Date.now();
  const q = [];
  if (b.v) {
    const cf = (req.cf ?? {}) as Record<string, string>;
    // Pseudonymous "seen before?" key; the IP is never stored.
    const vh = await hash(`${req.headers.get('cf-connecting-ip')}|${ua}|${env.SALT ?? ''}`);
    q.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO visits (sid, vh, start, last, city, region, country, tz, org, device, os, browser, lang, screen, ref, page)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(b.sid, vh, now, now, cut(cf.city, 80), cut(cf.region, 80), cut(cf.country, 8), cut(cf.timezone, 60), cut(cf.asOrganization, 120),
        ...['device', 'os', 'browser', 'lang', 'screen', 'ref', 'page'].map((k) => cut(b.v![k], 200))),
    );
  }
  q.push(
    env.DB.prepare('UPDATE visits SET last = ?, active = MAX(active, ?), scroll = MAX(scroll, ?) WHERE sid = ?')
      .bind(now, Math.min(+(b.a ?? 0) || 0, 36e3), Math.min(+(b.s ?? 0) || 0, 100), b.sid),
  );
  for (const e of (b.ev ?? []).slice(0, 40))
    q.push(env.DB.prepare('INSERT INTO events (sid, t, kind, detail, n) VALUES (?, ?, ?, ?, ?)').bind(b.sid, now, cut(e.k, 20), cut(e.d), +(e.n ?? 0) || 0));
  await env.DB.batch(q);
}
