// /tr: page text translation, cached per language in Postgres.
// Monthly budget TR_LIMIT (characters) protects the free DeepL and Gemini quotas.
import { db, meta } from '../_shared/db.ts';
import { cors, json, sha } from '../_shared/http.ts';
import { limited } from '../_shared/rl.ts';
import { LANGS, translate } from '../_shared/tr.ts';

const MAX = 40; // strings per request
const LEN = 1500; // characters per string
const CH = 1200; // characters per translation batch
const LIMIT = Number(Deno.env.get('TR_LIMIT') ?? 400_000);

Deno.serve(async (req) => {
  const h = cors(req);
  if (!h) return new Response('Forbidden', { status: 403 });
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  if (req.method !== 'POST') return json({ error: 'not found' }, 404, h);
  try {
    if (await limited(req, 'tr', 120)) return json({ error: 'busy' }, 429, h);
    const b = await req.json().catch(() => ({}));
    const to = String(b.to ?? '');
    if (to === 'en' || !LANGS.includes(to) || !Array.isArray(b.texts)) return json({ error: 'bad request' }, 400, h);
    return json(await run(to, b.texts), 200, h);
  } catch (e) {
    console.error(String(e));
    return json({ error: 'unavailable' }, 503, h);
  }
});

async function run(to: string, raw: unknown[]): Promise<string[]> {
  const xs = raw.slice(0, MAX).map((x) => String(x).trim().slice(0, LEN));
  const ks = await Promise.all(xs.map((x) => sha(x)));
  const got = new Map<string, string>();
  const { data } = await db.from('tr').select('k, v').eq('lang', to).in('k', ks);
  for (const r of data ?? []) got.set(r.k, r.v);
  const miss = [...new Set(ks.filter((k, i) => !got.has(k) && xs[i]))].map((k) => ks.indexOf(k));
  if (miss.length && (await within(miss.reduce((n, j) => n + xs[j].length, 0)))) {
    const groups: number[][] = [];
    let g: number[] = [];
    let n = 0;
    for (const j of miss) {
      if (g.length && n + xs[j].length > CH) groups.push(g), (g = []), (n = 0);
      g.push(j), (n += xs[j].length);
    }
    if (g.length) groups.push(g);
    const rows: { lang: string; k: string; v: string }[] = [];
    await Promise.all(groups.map(async (g) => {
      const out = await translate(to, g.map((j) => xs[j])).catch((e) => (console.error('tr', String(e)), null));
      out?.forEach((v, i) => {
        if (!v?.trim()) return;
        got.set(ks[g[i]], v.trim());
        rows.push({ lang: to, k: ks[g[i]], v: v.trim() });
      });
    }));
    if (rows.length) await db.from('tr').upsert(rows, { onConflict: 'lang,k' });
  }
  return xs.map((x, i) => got.get(ks[i]) ?? x);
}

// Counts characters sent for translation this month; false once the budget is used up.
async function within(chars: number): Promise<boolean> {
  const k = `tr-${new Date().toISOString().slice(0, 7)}`;
  const used = Number((await meta(k)) ?? 0);
  if (used + chars > LIMIT) return false;
  await db.from('meta').upsert({ k, v: String(used + chars) }, { onConflict: 'k' });
  return true;
}
