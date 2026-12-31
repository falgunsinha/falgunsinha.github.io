// Embeds texts for the build script (service key only).
import { secretKey } from '../_shared/db.ts';
import { embed } from '../_shared/embed.ts';
import { json } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST' || req.headers.get('authorization') !== `Bearer ${secretKey()}`) return json({ error: 'forbidden' }, 403, {});
  const b = await req.json().catch(() => ({}));
  const texts: string[] = (Array.isArray(b.texts) ? b.texts : []).slice(0, 8).map(String);
  return json({ data: await embed(texts) }, 200, {});
});
