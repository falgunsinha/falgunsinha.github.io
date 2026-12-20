// /t collects beacons, /stats serves totals, report() emails each visit.
import type { Env } from './index';

type Ev = { k: string; d?: string; n?: number };
type Hit = { sid: string; v?: Record<string, string>; a?: number; s?: number; ev?: Ev[] };
type Visit = {
  sid: string; vh: string; start: number; last: number; city: string; region: string; country: string; tz: string; org: string;
  device: string; os: string; browser: string; lang: string; screen: string; ref: string; page: string; active: number; scroll: number;
  mailed: number; sent: number;
};

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|facebookexternalhit|embedly/i;
const WAIT = 15 * 60e3; // email 15 min after a visit starts
const KEEP = 400 * 864e5; // keep about 13 months
const LIVE = "page NOT LIKE 'localhost%' AND page NOT LIKE '127.%'"; // local visits are emailed, not counted
const cut = (s: unknown, n = 300) => String(s ?? '').slice(0, n);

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

// Public totals, never single visits.
export async function stats(env: Env) {
  const day = 864e5, now = Date.now(), today = now - (now % day);
  const all = (sql: string) => env.DB.prepare(sql.replace('$LIVE', LIVE));
  const [t, td, c, src, d, rows, act] = await env.DB.batch([
    all('SELECT COUNT(*) sessions, COUNT(DISTINCT vh) visitors, MIN(start) first, AVG(active) time, AVG(scroll) scroll FROM visits WHERE $LIVE'),
    all(`SELECT COUNT(DISTINCT vh) n FROM visits WHERE $LIVE AND start >= ${today}`),
    // places: distinct region + city pairs per country
    all("SELECT country, COUNT(*) n, COUNT(DISTINCT region || '|' || city) places FROM visits WHERE $LIVE GROUP BY country ORDER BY n DESC"),
    all('SELECT ref, COUNT(*) n FROM visits WHERE $LIVE GROUP BY ref ORDER BY n DESC LIMIT 10'),
    all("SELECT date(start / 1000, 'unixepoch') d, COUNT(*) v FROM visits WHERE $LIVE GROUP BY d"),
    all("SELECT device, os, browser, CAST(strftime('%H', start / 1000, 'unixepoch') AS INTEGER) h FROM visits WHERE $LIVE"),
    all(`SELECT CASE WHEN kind = 'click' THEN 'cv' ELSE kind END k, COUNT(*) n FROM events JOIN visits USING (sid)
         WHERE $LIVE AND (kind IN ('chat', 'ask', 'fit', 'contact') OR (kind = 'click' AND detail LIKE '%CV%')) GROUP BY k`),
  ]);
  const tot = t.results[0] as { sessions: number; visitors: number; first: number; time: number; scroll: number };
  if (!tot.sessions) return { unique_visitors: 0, sessions: 0 };

  // Daily visits, linear trend and a 7-day forecast with a 95% band.
  const per = new Map((d.results as { d: string; v: number }[]).map((x) => [x.d, x.v]));
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  const days: { d: string; v: number; t?: number }[] = [];
  for (let x = tot.first - (tot.first % day); x <= today; x += day) days.push({ d: iso(x), v: per.get(iso(x)) ?? 0 });
  const n = days.length, mx = (n - 1) / 2, my = days.reduce((a, x) => a + x.v, 0) / n;
  const sxx = days.reduce((a, _, i) => a + (i - mx) ** 2, 0);
  const b = sxx ? days.reduce((a, x, i) => a + (i - mx) * (x.v - my), 0) / sxx : 0;
  const line = (i: number) => my + b * (i - mx);
  days.forEach((x, i) => (x.t = +line(i).toFixed(2)));
  const sd = n > 2 ? Math.sqrt(days.reduce((a, x, i) => a + (x.v - line(i)) ** 2, 0) / (n - 1)) : 0;
  const forecast = Array.from({ length: 7 }, (_, k) => {
    const v = Math.max(0, Math.round(line(n + k)));
    return { d: iso(today + (k + 1) * day), v, lo: +Math.max(0, v - 1.96 * sd).toFixed(2), hi: +(v + 1.96 * sd).toFixed(2) };
  });

  // Segments: device, OS and time of day (UTC).
  const band = (h: number) => (h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening');
  const seg = new Map<string, { sessions: number; hours: number[]; browsers: Record<string, number> }>();
  for (const r of rows.results as { device: string; os: string; browser: string; h: number }[]) {
    const k = `${r.device}, ${r.os}, ${band(r.h)} (UTC)`;
    const g = seg.get(k) ?? { sessions: 0, hours: Array(24).fill(0), browsers: {} as Record<string, number> };
    g.sessions++, g.hours[r.h]++, (g.browsers[r.browser] = (g.browsers[r.browser] ?? 0) + 1);
    seg.set(k, g);
  }
  const top = [...seg].sort((a, b) => b[1].sessions - a[1].sessions).slice(0, 5);
  const acts = Object.fromEntries((act.results as { k: string; n: number }[]).map((x) => [x.k, x.n]));
  return {
    unique_visitors: tot.visitors,
    visitors_today: (td.results[0] as { n: number }).n,
    sessions: tot.sessions,
    first_visit: iso(tot.first),
    forecasted_next_week: forecast.reduce((a, x) => a + x.v, 0),
    updated_at: new Date().toISOString(),
    avg_time_s: Math.round(tot.time),
    avg_scroll: Math.round(tot.scroll),
    actions: { assistant: acts.chat ?? 0, questions: acts.ask ?? 0, job_fits: acts.fit ?? 0, cv_downloads: acts.cv ?? 0, messages: acts.contact ?? 0 },
    countries: c.results,
    sources: src.results,
    segments: Object.fromEntries(top.map(([k, g]) => [k, g.sessions])),
    segment_detail: top.map(([name, g]) => ({ name, ...g, share: +(g.sessions / tot.sessions).toFixed(4) })),
    daily: days,
    forecast,
  };
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);
const when = (t: number, tz = 'Europe/Berlin') =>
  new Date(t).toLocaleString('en-GB', { timeZone: tz || 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });
const country = (c: string) => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) ?? c;
  } catch {
    return c;
  }
};

function mail(v: Visit, ev: Ev[], seen: { n: number; first: number }, update: boolean) {
  const place = [v.city, v.region, country(v.country)].filter(Boolean).join(', ') || 'Unknown';
  const secs = new Map<string, number>();
  ev.filter((e) => e.k === 'sec').forEach((e) => secs.set(e.d!, (secs.get(e.d!) ?? 0) + (e.n ?? 0)));
  const list = (k: string) => ev.filter((e) => e.k === k).map((e) => e.d!);
  const rows: [string, string][] = [
    ['When', `${when(v.start)} (Berlin)${v.tz && v.tz !== 'Europe/Berlin' ? ` · their time ${when(v.start, v.tz)}` : ''}`],
    ['Where', place],
    ['Network', v.org || '–'],
    ['Device', [v.device, v.os, v.browser, v.screen].filter(Boolean).join(' · ')],
    ['Language', v.lang || '–'],
    ['Source', v.ref || 'Direct'],
    ['Page', `${v.page}${/^(localhost|127\.)/.test(v.page) ? ' (local test)' : ''}`],
    ['Visitor', seen.n ? `Returning (about ${seen.n + 1} visits, first ${when(seen.first)})` : 'New'],
    ['Time on page', dur(v.active)],
    ['Scrolled', `${v.scroll}%`],
    ['Sections', [...secs].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${dur(n)}`).join(' · ') || '–'],
    ['Clicks', list('click').join(' · ') || '–'],
    ['Opened assistant', list('chat').length ? 'Yes' : 'No'],
    ['Questions', list('ask').map((x) => `“${x}”`).join('<br>') || '–'],
    ['Job fit', list('fit').join('<br>') || '–'],
    ['Contact form', list('contact').length ? 'Sent' : '–'],
  ];
  const on = Date.now() - v.last < 2 * 60e3;
  const note = update ? 'They kept browsing after the first email: this is the full visit.' : on ? 'Still on the page when this was sent; an update follows if they do more.' : '';
  const html = `<div style="font:14px/1.5 -apple-system,Segoe UI,sans-serif;color:#1f2937">
<h2 style="margin:0 0 4px;font-size:18px">${update ? 'Visit update' : 'Portfolio visit'} · ${esc(place)}</h2>
${note ? `<p style="margin:0 0 12px;color:#6b7280">${note}</p>` : '<div style="height:8px"></div>'}
<table style="border-collapse:collapse">${rows
    .map(([k, x]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b7280;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:4px 0">${k === 'Questions' || k === 'Job fit' ? x.split('<br>').map(esc).join('<br>') : esc(x)}</td></tr>`)
    .join('')}</table></div>`;
  const subject = `${update ? 'Visit update' : 'Portfolio visit'}: ${v.city || country(v.country) || 'Unknown'} · ${v.device} · ${dur(v.active)}${v.ref && v.ref !== 'Direct' ? ` · ${v.ref}` : ''}`;
  return { subject, html };
}

// Cron: email each visit 15 min after it starts (mailed 0 → 1),
// and one update if it went on, once quiet for 15 min (1 → 2).
export async function report(env: Env) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM events WHERE t < ?').bind(now - KEEP),
    env.DB.prepare('DELETE FROM visits WHERE start < ?').bind(now - KEEP),
    env.DB.prepare('UPDATE visits SET mailed = 2 WHERE mailed = 1 AND last <= sent AND sent < ?').bind(now - WAIT),
  ]);
  if (!env.RESEND_KEY) return;
  const { results } = await env.DB.prepare(
    'SELECT * FROM visits WHERE (mailed = 0 AND start < ?) OR (mailed = 1 AND last > sent AND last < ?) ORDER BY start LIMIT 20',
  ).bind(now - WAIT, now - WAIT).all<Visit>();
  for (const v of results) {
    const update = v.mailed === 1;
    const ev = (await env.DB.prepare('SELECT kind k, detail d, n FROM events WHERE sid = ? ORDER BY t').bind(v.sid).all<Ev>()).results;
    const seen = (await env.DB.prepare('SELECT COUNT(*) n, MIN(start) first FROM visits WHERE vh = ? AND start < ?')
      .bind(v.vh, v.start).first<{ n: number; first: number }>())!;
    const { subject, html } = mail(v, ev, seen, update);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: 'Portfolio <onboarding@resend.dev>', to: env.MAIL_TO, subject, html }),
    });
    if (!r.ok) return console.error('email failed', r.status, await r.text());
    await env.DB.prepare('UPDATE visits SET mailed = ?, sent = ? WHERE sid = ?').bind(update ? 2 : 1, now, v.sid).run();
  }
}
