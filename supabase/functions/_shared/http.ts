// CORS, JSON replies, hashing and the SSE stream shared by the functions.
const enc = new TextEncoder();

export type Send = (o: object) => void;

export function cors(req: Request): Record<string, string> | null {
  const o = req.headers.get('origin') ?? '';
  const ok = (Deno.env.get('ORIGINS') ?? '').split(',').map((x) => x.trim());
  if (!ok.includes(o)) return null;
  return {
    'access-control-allow-origin': o,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'origin',
  };
}

export const json = (o: object, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(o), { status, headers: { ...h, 'content-type': 'application/json' } });

export async function sha(s: string) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// Streams `run`'s events as SSE; the stream ends after `run` finishes.
export function sse(h: Record<string, string>, run: (send: Send) => Promise<void>) {
  const body = new ReadableStream({
    async start(c) {
      const send: Send = (o) => {
        try {
          c.enqueue(enc.encode(`data: ${JSON.stringify(o)}\n\n`));
        } catch { /* client left */ }
      };
      try {
        await run(send);
      } catch (e) {
        console.error(String(e));
        send({ t: 'err' });
      }
      send({ t: 'end' });
      c.close();
    },
  });
  return new Response(body, { headers: { ...h, 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
}
