// Prints src/data/content.ts as JSON for build.py.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const src = readFileSync(new URL('../src/data/content.ts', import.meta.url), 'utf8')
  .replace(/import\.meta\.env\.\w+/g, 'undefined');
const file = join(mkdtempSync(join(tmpdir(), 'content-')), 'content.ts');
writeFileSync(file, src);
process.stdout.write(JSON.stringify(await import(pathToFileURL(file).href)));
