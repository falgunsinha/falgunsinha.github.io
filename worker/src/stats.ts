// /stats: public totals, never single visits.
import type { Env } from './index';
import { LIVE } from './common';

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
