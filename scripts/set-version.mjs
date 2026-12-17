import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const next = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(next ?? '')) { console.error('usage: node scripts/set-version.mjs <x.y.z>'); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const current = /NOFLY_VERSION = '([^']+)'/.exec(readFileSync(join(root, 'scripts/nofly-mcp.mjs'), 'utf8'))?.[1];
const walk = (dir) => readdirSync(dir).flatMap((n) => (['.git', 'node_modules'].includes(n) ? [] : statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
let changed = 0;
for (const f of walk(root).filter((p) => /\.(md|json|toml|mjs|yml)$/.test(p))) {
  const before = readFileSync(f, 'utf8');
  const after = before.replace(/@nofly\/agent@\d+\.\d+\.\d+/g, `@nofly/agent@${next}`).replace(/NOFLY_VERSION = '\d+\.\d+\.\d+'/, `NOFLY_VERSION = '${next}'`);
  if (after !== before) { writeFileSync(f, after); changed++; }
}
console.log(`pinned @nofly/agent@${next} in ${changed} files`);
if (current !== next) {
  const plugin = JSON.parse(readFileSync(join(root, '.claude-plugin/plugin.json'), 'utf8'));
  const [major, minor, patch] = plugin.version.split('.').map(Number);
  const bumped = `${major}.${minor}.${patch + 1}`;
  for (const f of ['.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'gemini-extension.json', '.cursor-plugin/plugin.json']) {
    const p = join(root, f);
    writeFileSync(p, readFileSync(p, 'utf8').replace(`"version": "${plugin.version}"`, `"version": "${bumped}"`));
  }
  console.log(`plugin ${plugin.version} -> ${bumped}`);
}
