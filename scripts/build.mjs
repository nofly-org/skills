import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const errors = [];
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');

const split = (text) => {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: text.slice(m[0].length).trim() };
};

const version = /NOFLY_VERSION = '([^']+)'/.exec(read('scripts/nofly-mcp.mjs'))?.[1];
if (!version) errors.push('scripts/nofly-mcp.mjs has no NOFLY_VERSION');

const walk = (dir) => readdirSync(join(root, dir)).flatMap((n) => {
  const p = dir ? `${dir}/${n}` : n;
  if (['.git', 'node_modules'].includes(n)) return [];
  return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
});
for (const p of walk('').filter((f) => /\.(md|json|toml|mjs|yml)$/.test(f))) {
  for (const m of read(p).matchAll(/@nofly\/agent@(\d+\.\d+\.\d+)/g)) if (m[1] !== version) errors.push(`${p} pins @nofly/agent@${m[1]}, launcher pins ${version}`);
  if (p.endsWith('.json')) { try { JSON.parse(read(p)); } catch (e) { errors.push(`${p} is not valid JSON: ${e.message}`); } }
}

const plugin = JSON.parse(read('.claude-plugin/plugin.json'));
const market = JSON.parse(read('.claude-plugin/marketplace.json'));
const gemini = JSON.parse(read('gemini-extension.json'));
const cursor = JSON.parse(read('.cursor-plugin/plugin.json'));
const entry = market.plugins.find((p) => p.name === plugin.name);
if (!entry) errors.push('marketplace.json does not list the plugin');
if (cursor.name !== plugin.name) errors.push(`.cursor-plugin/plugin.json name ${cursor.name} differs from plugin.json ${plugin.name}`);
for (const [name, v] of [['marketplace.json', entry?.version], ['gemini-extension.json', gemini.version], ['.cursor-plugin/plugin.json', cursor.version]]) if (v !== plugin.version) errors.push(`${name} version ${v} differs from plugin.json ${plugin.version}`);

const skills = {};
for (const dir of readdirSync(join(root, 'skills'))) {
  const p = `skills/${dir}/SKILL.md`;
  if (!existsSync(join(root, p))) { errors.push(`skills/${dir} has no SKILL.md`); continue; }
  const { meta, body } = split(read(p));
  if (meta.name !== dir) errors.push(`${p}: name "${meta.name}" should be "${dir}"`);
  if (!/^[a-z0-9-]{1,64}$/.test(meta.name ?? '')) errors.push(`${p}: name must be lowercase letters, digits and hyphens`);
  if (!meta.description || meta.description.length > 1024) errors.push(`${p}: description must be 1-1024 characters`);
  skills[dir] = body.replace(/^# .*\n+/, '');
}

const toml = (s) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const want = {};
for (const file of readdirSync(join(root, 'commands')).filter((f) => f.endsWith('.md'))) {
  const { meta, body } = split(read(`commands/${file}`));
  if (!meta.description) errors.push(`commands/${file} has no description`);
  const used = Object.keys(skills).filter((s) => body.includes(`the ${s} skill`));
  let prompt = body.replace(/\$ARGUMENTS/g, '{{args}}');
  for (const s of used) prompt = prompt.replace(`the ${s} skill`, `the "${s}" steps below`);
  for (const s of used) prompt += `\n\n## ${s}\n\n${skills[s]}`;
  if (prompt.includes("'''")) errors.push(`commands/${file} contains ''' and cannot be written as a TOML literal`);
  want[`commands/nofly/${file.replace(/\.md$/, '.toml')}`] = `description = ${toml(meta.description ?? '')}\nprompt = '''\n${prompt}\n'''\n`;
}
for (const [p, content] of Object.entries(want)) {
  const have = existsSync(join(root, p)) ? read(p) : null;
  if (have === content) continue;
  if (check) errors.push(`${p} is out of date: run node scripts/build.mjs`);
  else { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), content); console.log(`wrote ${p}`); }
}
if (existsSync(join(root, 'commands/nofly'))) for (const f of readdirSync(join(root, 'commands/nofly'))) if (!want[`commands/nofly/${f}`]) errors.push(`commands/nofly/${f} has no source command`);

if (errors.length) { for (const e of errors) console.error(`x ${e}`); process.exit(1); }
console.log(`ok: ${Object.keys(skills).length} skills, ${Object.keys(want).length} commands, NoFly ${version}, plugin ${plugin.version} (${relative(process.cwd(), root) || '.'})`);
