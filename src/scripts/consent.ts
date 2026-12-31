// Privacy banner on the first visit, reopened from the footer; others read it via consent().
import { within } from './dom';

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
  const q = within(box);
  const sw = (k: keyof Choice) => q<HTMLInputElement>(`[name="${k}"]`);
  const save = (c: Choice) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...c, t: new Date().toISOString().slice(0, 10) }));
    } catch {}
    box.hidden = true;
    dispatchEvent(new CustomEvent<Choice>('consent', { detail: c }));
  };
  // Sits just above the link that reopened it; back in the corner when opened by itself.
  const place = (at?: Element) => {
    if (!at) {
      box.style.left = box.style.bottom = '';
      return;
    }
    const r = at.getBoundingClientRect(), w = box.offsetWidth;
    box.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.right - w))}px`;
    box.style.bottom = `${innerHeight - r.top + 10}px`;
  };
  const show = (details = false, at?: Element) => {
    const c = consent() ?? { stats: false, hc: false };
    sw('stats').checked = c.stats;
    sw('hc').checked = c.hc;
    q('[data-details]').hidden = !details;
    q('[data-more]').hidden = details;
    q('[data-less]').hidden = !details;
    q('[data-save]').hidden = !details;
    box.hidden = false;
    if (at) place(at);
  };
  q('[data-all]').addEventListener('click', () => save({ stats: true, hc: true }));
  q('[data-none]').addEventListener('click', () => save({ stats: false, hc: false }));
  q('[data-more]').addEventListener('click', () => show(true));
  q('[data-less]').addEventListener('click', () => show(false));
  q('[data-save]').addEventListener('click', () => save({ stats: sw('stats').checked, hc: sw('hc').checked }));
  document.querySelectorAll('[data-privacy]').forEach((b) => b.addEventListener('click', () => show(true, b)));
  addEventListener('keydown', (e) => e.key === 'Escape' && (box.hidden = true));
  if (!consent()) show();
}
