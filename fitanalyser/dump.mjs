// Prints src/data/content.ts as JSON for build.py, with src/data/cv.ts under "cvdata".
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const load = async (name) => {
  const src = readFileSync(new URL(`../src/data/${name}.ts`, import.meta.url), 'utf8')
    .replace(/import\.meta\.env\.\w+/g, 'undefined');
  const file = join(mkdtempSync(join(tmpdir(), `${name}-`)), `${name}.ts`);
  writeFileSync(file, src);
  return import(pathToFileURL(file).href);
};

process.stdout.write(JSON.stringify({ ...(await load('content')), cvdata: (await load('cv')).cv }));
