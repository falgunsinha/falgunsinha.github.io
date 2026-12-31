// Embeddings with Supabase's built-in gte-small (English only).

// Provided by the Edge Runtime at run time; only its type is declared here.
declare const Supabase: {
  ai: { Session: new (model: string) => { run(text: string, o: { mean_pool: boolean; normalize: boolean }): Promise<unknown> } };
};

const session = new Supabase.ai.Session('gte-small');

export async function embed(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (const t of texts) {
    const v = await session.run(t, { mean_pool: true, normalize: true });
    out.push(Array.from(v as ArrayLike<number>));
  }
  return out;
}
