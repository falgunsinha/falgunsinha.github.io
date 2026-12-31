// Gemini over REST (GEMINI_API_KEY, GEMINI_MODEL; optional GEMINI_THINKING).
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

export type Turn = { role: 'user' | 'model'; text: string };

function body(sys: string, turns: Turn[], max: number, temp: number, extra: object = {}) {
  const cfg: Record<string, unknown> = { maxOutputTokens: max, temperature: temp, ...extra };
  const think = Deno.env.get('GEMINI_THINKING');
  if (think) cfg.thinkingConfig = JSON.parse(think);
  return JSON.stringify({
    systemInstruction: { parts: [{ text: sys }] },
    contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig: cfg,
  });
}

async function call(path: string, b: string) {
  const r = await fetch(`${BASE}${Deno.env.get('GEMINI_MODEL')}:${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY') ?? '' },
    body: b,
  });
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  return r;
}

type Reply = { promptFeedback?: { blockReason?: string }; candidates?: { content?: { parts?: { text?: string }[] } }[] };

// Text of one response chunk; throws when Gemini blocked the request.
function text(j: Reply): string {
  if (j.promptFeedback?.blockReason) throw new Error(`blocked: ${j.promptFeedback.blockReason}`);
  return (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
}

// One short, non-streamed reply.
export async function once(sys: string, user: string, max = 300): Promise<string> {
  const r = await call('generateContent', body(sys, [{ role: 'user', text: user }], max, 0));
  return text(await r.json());
}

// A reply parsed as JSON that follows `schema` (Gemini schema: types in capitals).
export async function obj<T>(sys: string, user: string, schema: object, max = 1200): Promise<T> {
  const extra = { responseMimeType: 'application/json', responseSchema: schema };
  const r = await call('generateContent', body(sys, [{ role: 'user', text: user }], max, 0, extra));
  return JSON.parse(text(await r.json())) as T;
}

// Streams the answer text piece by piece.
export async function* stream(sys: string, turns: Turn[], max = 700): AsyncGenerator<string> {
  const r = await call('streamGenerateContent?alt=sse', body(sys, turns, max, 0.3));
  const rd = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) {
    const { done, value } = await rd.read();
    if (done) return;
    const parts = (buf += value).split(/\r?\n\r?\n/);
    buf = parts.pop()!;
    for (const p of parts) {
      if (!p.startsWith('data:')) continue;
      const t = text(JSON.parse(p.slice(5)));
      if (t) yield t;
    }
  }
}
