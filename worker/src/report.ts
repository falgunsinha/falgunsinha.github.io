// Cron: emails each visit.
import type { Env } from './index';
import { type Ev, KEEP, type Visit, WAIT } from './common';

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
