export type Ev = { k: string; d?: string; n?: number };
export type Hit = { sid: string; v?: Record<string, string>; a?: number; s?: number; ev?: Ev[] };
export type Visit = {
  sid: string; vh: string; start: number; last: number; city: string; region: string; country: string; tz: string; org: string;
  device: string; os: string; browser: string; lang: string; screen: string; ref: string; page: string; active: number; scroll: number;
  mailed: number; sent: number;
};

export const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|facebookexternalhit|embedly/i;
export const WAIT = 15 * 60e3; // email 15 min after a visit starts
export const KEEP = 400 * 864e5; // keep about 13 months
export const LIVE = "page NOT LIKE 'localhost%' AND page NOT LIKE '127.%'"; // local visits are emailed, not counted
export const cut = (s: unknown, n = 300) => String(s ?? '').slice(0, n);
