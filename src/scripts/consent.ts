// Privacy banner on the first visit, reopened from the footer; others read it via consent().

export type Choice = { stats: boolean; hc: boolean };
const KEY = 'consent';

export const consent = (): Choice | null => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return c && typeof c.hc === 'boolean' ? c : null;
  } catch {
    return null;
  }
};

const box = document.getElementById('consent');
if (box) {
  const q = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!;
  const sw = (k: keyof Choice) => q<HTMLInputElement>(`[name="${k}"]`);
  const save = (c: Choice) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...c, t: new Date().toISOString().slice(0, 10) }));
    } catch {}
    box.hidden = true;
    dispatchEvent(new CustomEvent<Choice>('consent', { detail: c }));
  };
  const show = (details = false) => {
    const c = consent() ?? { stats: true, hc: false };
    sw('stats').checked = c.stats;
    sw('hc').checked = c.hc;
    q('[data-details]').hidden = !details;
    q('[data-more]').hidden = details;
    q('[data-save]').hidden = !details;
    box.hidden = false;
  };
  q('[data-all]').addEventListener('click', () => save({ stats: true, hc: true }));
  q('[data-none]').addEventListener('click', () => save({ stats: false, hc: false }));
  q('[data-more]').addEventListener('click', () => show(true));
  q('[data-save]').addEventListener('click', () => save({ stats: sw('stats').checked, hc: sw('hc').checked }));
  document.querySelectorAll('[data-privacy]').forEach((b) => b.addEventListener('click', () => show(true)));
  if (!consent()) show();
}
