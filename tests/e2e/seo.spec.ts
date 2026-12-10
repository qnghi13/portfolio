import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test('share metadata per language', async ({ page }) => {
  const meta = async (p: string) => {
    await page.goto(p);
    return {
      title: await page.title(),
      desc: await page.locator('meta[name="description"]').getAttribute('content'),
      og: await page.locator('meta[property="og:image"]').getAttribute('content'),
    };
  };
  const en = await meta('/');
  const vi = await meta('/vi/');
  expect(en.og).toBe('https://qnghi13.cv/og.png');
  expect(vi.og).toBe('https://qnghi13.cv/og.png');
  expect(en.title.length).toBeGreaterThan(10);
  expect(en.desc).not.toBe(vi.desc);
});

test('og image is a 1200x630 png', async ({ request }) => {
  const res = await request.get('/og.png');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
  const buf = await res.body();
  expect(buf.readUInt32BE(16)).toBe(1200);
  expect(buf.readUInt32BE(20)).toBe(630);
});

test('sitemap lists both languages and robots points to it', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  const sm = await (await request.get('/sitemap-0.xml')).text();
  for (const u of ['https://qnghi13.cv/', 'https://qnghi13.cv/vi/', 'https://qnghi13.cv/projects/da-agent/', 'https://qnghi13.cv/vi/projects/da-agent/'])
    expect(sm).toContain(`<loc>${u}</loc>`);
  expect(sm).not.toContain('404');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://qnghi13.cv/sitemap-index.xml');
});

test('no phone number anywhere in built html/js', () => {
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(html|js|xml|txt|json)$/.test(f.name) && /375885651/.test(fs.readFileSync(p, 'utf8'))) hits.push(p);
    }
  };
  walk(path.resolve(process.cwd(), 'dist'));
  expect(hits).toEqual([]);
});
