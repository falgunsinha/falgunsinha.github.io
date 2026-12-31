// Supabase client with the project secret key (SB_SECRET_KEY), else the built-in service key.
import { createClient } from 'npm:@supabase/supabase-js@2';

export const secretKey = () => Deno.env.get('SB_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

export const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), { auth: { persistSession: false } });

export async function meta(k: string): Promise<string | null> {
  const { data } = await db.from('meta').select('v').eq('k', k).maybeSingle();
  return data?.v ?? null;
}

// Pgvector columns and arguments travel as '[...]' strings.
export const vec = (v: number[]) => JSON.stringify(v);
