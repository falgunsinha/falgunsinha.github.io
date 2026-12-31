export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Split = HTMLElement & { split?: { revert(): void } | null };

// A querySelector bound to `root` that returns a typed element.
export const within = (root: ParentNode) => <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
