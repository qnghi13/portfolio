// Mobile Lighthouse gate for / and /vi/ against `astro preview`. Usage: node scripts/lighthouse.mjs [baseUrl]
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
const base = process.argv[2];
let server;
if (!base) {
  execSync('npx astro build', { stdio: 'ignore' });
  server = spawn('npx', ['astro', 'preview', '--port', '4340'], { shell: true, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 4000));
}
const root = base ?? 'http://localhost:4340';
const MIN = { performance: 0.9, accessibility: 0.95, 'best-practices': 0.9, seo: 0.95 };
let ok = true;
fs.mkdirSync('.lighthouseci', { recursive: true });
for (const p of ['/', '/vi/', '/projects/da-agent/']) {
  const out = `.lighthouseci/${p.replace(/\W+/g, '_') || 'root'}.json`;
  execSync(`npx lighthouse ${root}${p} --quiet --chrome-flags="--headless=new" --output=json --output-path=${out} --form-factor=mobile --screenEmulation.mobile`, { stdio: 'ignore' });
  const r = JSON.parse(fs.readFileSync(out, 'utf8'));
  const scores = Object.fromEntries(Object.entries(r.categories).map(([k, v]) => [k, v.score]));
  const fails = Object.entries(MIN).filter(([k, m]) => scores[k] < m);
  if (fails.length) ok = false;
  console.log(p, JSON.stringify(scores), fails.length ? 'FAIL ' + fails.map(([k]) => k).join(',') : 'OK');
  for (const [id, a] of Object.entries(r.audits)) if (a.score !== null && a.score < 0.9 && ['metrics', 'opportunity'].includes(a.details?.type) === false && a.scoreDisplayMode === 'binary') console.log('   -', id, a.title);
  for (const k of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']) console.log('   ', k, r.audits[k].displayValue);
}
if (server) execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' });
process.exit(ok ? 0 : 1);
