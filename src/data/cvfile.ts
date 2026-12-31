import { readdirSync } from 'node:fs';

const dir = 'public/media/docs/cv';

/** The CV PDF: the only *cv.pdf in the cv folder (build-time only). */
export const cvFile = () => {
  const found = readdirSync(dir).filter((f) => /cv\.pdf$/i.test(f));
  if (found.length !== 1) throw new Error(`Expected one *cv.pdf in ${dir}, found ${found.length}.`);
  return `media/docs/cv/${found[0]}`;
};
