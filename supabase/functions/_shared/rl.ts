// Per-visitor rate limit by salted IP hash (kept one day), so bots cannot drain the quota.
import { db } from './db.ts';
import { sha } from './http.ts';

const MAX = Number(Deno.env.get('RATE') ?? 12); // requests per minute

export async function limited(req: Request, scope = 'chat', max = MAX): Promise<boolean> {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  const vh = await sha(`${scope}|${ip}|${Deno.env.get('SALT') ?? ''}`);
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await db.from('hits').select('*', { count: 'exact', head: true }).eq('vh', vh).gt('at', since);
  if ((count ?? 0) >= max) return true;
  await db.from('hits').insert({ vh });
  if (Math.random() < 0.02) await sweep();
  return false;
}

// Drops old rate-limit hits and cached answers.
async function sweep() {
  const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
  await db.from('hits').delete().lt('at', ago(86_400_000));
  await db.from('qcache').delete().lt('at', ago(30 * 86_400_000));
}
