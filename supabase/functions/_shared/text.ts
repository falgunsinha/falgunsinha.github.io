import type { Doc } from './search.ts';

export const norm = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Numbered profile chunks for the model's context.
export const context = (docs: Doc[]) => docs.map((d, i) => `[${i + 1}] ${d.t}: ${d.x}`).join('\n');
