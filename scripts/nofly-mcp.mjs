import { spawn } from 'node:child_process';

const NOFLY_VERSION = '0.3.62';
const args = ['-y', `@nofly/agent@${NOFLY_VERSION}`, 'mcp', 'serve'];
const child = process.platform === 'win32'
  ? spawn(`npx ${args.join(' ')}`, { stdio: 'inherit', shell: true })
  : spawn('npx', args, { stdio: 'inherit' });
child.on('error', (e) => {
  process.stderr.write(`nofly: could not start npx (${e.message}). Install Node.js 18 or newer, or run: npm i -g @nofly/agent@${NOFLY_VERSION}\n`);
  process.exit(1);
});
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s));
