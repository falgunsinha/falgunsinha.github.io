import { report } from './report';
import { stats } from './stats';
import { collect } from './track';

export interface Env {
  DB: D1Database;
  ORIGINS: string;
  MAIL_TO: string;
  PING_URL?: string;
  RESEND_KEY?: string;
  SALT?: string;
}

export default {
  async fetch(req, env, ctx) {
    const h = cors(req, env);
    if (!h) return new Response('Forbidden', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    const path = new URL(req.url).pathname;
    if (path === '/t' && req.method === 'POST') {
      const body = await req.text();
      ctx.waitUntil(collect(body, req, env).catch((e) => console.error('track', e)));
      return new Response(null, { status: 204, headers: h });
    }
    if (path === '/stats' && req.method === 'GET') {
      const c = caches.default, k = new Request(req.url);
      const hit = await c.match(k);
      if (hit) return new Response(hit.body, { headers: { ...h, 'content-type': 'application/json' } });
      const r = json(await stats(env), 200, { 'cache-control': 'max-age=600' });
      ctx.waitUntil(c.put(k, r.clone()));
      return new Response(r.body, { headers: { ...h, 'content-type': 'application/json' } });
    }
    return json({ error: 'not found' }, 404, h);
  },
  async scheduled(ev, env, ctx) {
    ctx.waitUntil(report(env));
    const t = new Date(ev.scheduledTime);
    if (env.PING_URL && t.getUTCHours() === 3 && t.getUTCMinutes() < 15) {
      ctx.waitUntil(fetch(env.PING_URL).catch((e) => console.error('ping', e)));
    }
  },
} satisfies ExportedHandler<Env>;

function cors(req: Request, env: Env) {
  const o = req.headers.get('origin') ?? '';
  if (!env.ORIGINS.split(',').includes(o)) return null;
  return {
    'access-control-allow-origin': o,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'origin',
  };
}

const json = (o: object, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(o), { status, headers: { ...h, 'content-type': 'application/json' } });
