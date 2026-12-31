// Runs a script in fitanalyser/ with the project venv's Python (any OS).
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const bin = process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python';
const [script, ...args] = process.argv.slice(2);
const r = spawnSync(join(dir, '.venv', bin), [join(dir, script), ...args], { stdio: 'inherit' });
process.exit(r.status ?? 1);
