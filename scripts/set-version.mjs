import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const next = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(next ?? '')) { console.error('usage: node scripts/set-version.mjs <x.y.z>'); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (dir) => readdirSync(dir).flatMap((n) => (['.git', 'node_modules'].includes(n) ? [] : statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
let changed = 0;
for (const f of walk(root).filter((p) => /\.(md|json|toml|mjs|yml)$/.test(p))) {
  const before = readFileSync(f, 'utf8');
  const after = before.replace(/@nofly\/agent@\d+\.\d+\.\d+/g, `@nofly/agent@${next}`).replace(/NOFLY_VERSION = '\d+\.\d+\.\d+'/, `NOFLY_VERSION = '${next}'`);
  if (after !== before) { writeFileSync(f, after); changed++; }
}
console.log(`pinned @nofly/agent@${next} in ${changed} files`);
