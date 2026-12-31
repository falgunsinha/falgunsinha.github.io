// Profile search: nearest chunks by meaning plus rare-word (keyword) matches.
import { db, vec } from './db.ts';

export type Doc = { id: string; t: string; s: string; u: string; x: string };

// Keyword hits first (they match exact terms), then the nearest chunks; up to n + k in all.
export async function search(v: number[], q: string, n = 6, k = 2): Promise<Doc[]> {
  const [near, kw] = await Promise.all([db.rpc('match_docs', { q: vec(v), n }), db.rpc('match_kw', { q, n: k })]);
  if (near.error) throw near.error;
  const hits = (kw.data ?? []) as Doc[];
  const seen = new Set(hits.map((d) => d.id));
  return [...hits, ...(near.data as Doc[]).filter((d) => !seen.has(d.id))];
}
