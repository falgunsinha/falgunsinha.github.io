// Keeps the free Supabase project active: one read per call, and a write at most every 12 hours.
import { db, meta } from '../_shared/db.ts';
import { json } from '../_shared/http.ts';

const GAP = 12 * 36e5;

Deno.serve(async () => {
  const last = Number((await meta('ping')) ?? 0);
  if (Date.now() - last > GAP) await db.from('meta').upsert({ k: 'ping', v: String(Date.now()) });
  return json({ ok: true }, 200, {});
});
