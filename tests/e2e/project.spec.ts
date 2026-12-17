import { test, expect } from '@playwright/test';

const DA_METRICS = ['60%', '9%', '~$0.002', '6 s', '+36%', '−69%', '66% vs 65%'];

for (const [prefix, lang, heads] of [
  ['', 'en', ['Problem', 'Approach', 'Results']],
  ['/vi', 'vi', ['Bài toán', 'Cách tiếp cận', 'Kết quả']],
] as const) {
  test(`DA-Agent detail page (${lang})`, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto(`${prefix}/projects/da-agent/`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('DA-Agent');
    for (const h of heads) await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
    const metrics = page.locator('[data-project-metrics]');
    for (const m of DA_METRICS) await expect(metrics).toContainText(m);
    await expect(page.locator('[data-tech]')).toContainText('LangGraph');
    await expect(page.locator('a[href="https://github.com/qnghi13/DA-Agent"]').first()).toBeVisible();
    const imgs = page.locator('[data-gallery] img');
    await expect(imgs).toHaveCount(3);
    for (const alt of await imgs.evaluateAll((els) => els.map((e) => e.getAttribute('alt') ?? '')))
      expect(alt.length).toBeGreaterThan(10);
    // The demo video is a facade: thumbnail only, no YouTube player until the visitor clicks play.
    await expect(page.locator('[data-youtube="OJlKiuU8PiM"]')).toHaveCount(1);
    await expect(page.locator('iframe')).toHaveCount(0);
    const html = await (await page.request.get(`${prefix}/projects/da-agent/`)).text();
    expect(html).toContain('i.ytimg.com/vi/OJlKiuU8PiM/maxresdefault.jpg');
    expect(requests.filter((u) => /youtube(-nocookie)?\.com/.test(u))).toEqual([]);
    await expect(page.locator('canvas')).toHaveCount(0);
  });
}

test('fall detection shows the model comparison chart', async ({ page }) => {
  await page.goto('/projects/fall-detection/');
  const rows = page.locator('[data-chart] [data-chart-row]');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('YOLOv8n');
  await expect(rows.nth(0)).toContainText('0.854');
  await expect(rows.nth(0)).toContainText('0.930');
  await expect(rows.nth(1)).toContainText('0.803');
  await expect(rows.nth(2)).toContainText('RT-DETR');
  await expect(rows.nth(2)).toContainText('0.805');
});

test('VietNorm page links the live demo and the repo', async ({ page }) => {
  await page.goto('/projects/vietnorm/');
  const header = page.locator('article header');
  await expect(header.locator('a[href="https://huggingface.co/spaces/qnghi13/VietNorm"]')).toBeVisible();
  await expect(header.locator('a[href="https://github.com/qnghi13/VietNorm"]')).toBeVisible();
  await expect(page.locator('[data-project-metrics]')).toContainText('84%');
  await expect(page.locator('[data-gallery] img')).toHaveCount(2);
});

test('Medical RAG page says it is a team project and shows no GitHub button', async ({ page }) => {
  await page.goto('/vi/projects/medical-rag/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Medical RAG');
  await expect(page.locator('article header')).toContainText('Nhóm 4 người');
  await expect(page.locator('article header a[href*="github.com"]')).toHaveCount(0);
  await expect(page.locator('[data-project-metrics]')).toContainText('0.927');
  const img = page.locator('[data-gallery] img');
  await expect(img).toHaveCount(1);
  await expect(img).toHaveAttribute('alt', /BM25.*BGE-M3.*Qwen3\.6-35B-A3B/);
});

test('language switch on a deep link keeps the project', async ({ page }) => {
  await page.goto('/vi/projects/da-agent/');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/da-agent\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('back link returns to the projects section', async ({ page }) => {
  await page.goto('/vi/projects/legal-rag/');
  await expect(page.locator('a[href="/vi/#projects"]').first()).toBeVisible();
});

test('unknown project slug is a 404', async ({ page }) => {
  const res = await page.goto('/projects/nope/');
  expect(res?.status()).toBe(404);
});
