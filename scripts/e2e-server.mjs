// Builds the site twice (default + with a test YouTube id) and serves both, for Playwright.
import { spawn, execSync } from 'node:child_process';
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
run('npx astro build');
run('npx astro build --outDir dist-yt', { PUBLIC_YT_ID: 'TESTID12345' });
const serve = (args) => spawn('npx', ['astro', 'preview', ...args], { stdio: 'inherit', shell: true });
serve(['--port', '4321']);
serve(['--port', '4322', '--outDir', 'dist-yt']);
