import { test, expect } from '@playwright/test';

const SKILLS: Record<string, string[]> = {
  programming: ['Python', 'SQL', 'C++'],
  llm: ['LangGraph', 'LangChain', 'RAG', 'Tool calling', 'Prompt engineering'],
  backend: ['FastAPI', 'PostgreSQL', 'DuckDB', 'ChromaDB', 'Neo4j'],
  ml: ['Scikit-learn', 'Ultralytics YOLO', 'OpenCV', 'Pandas', 'NumPy'],
  mlops: ['Docker', 'vLLM', 'GitHub Actions', 'OpenTelemetry', 'Git', 'Ragas'],
};

for (const [path, lang] of [['/', 'en'], ['/vi/', 'vi']] as const) {
  test.describe(`home ${lang}`, () => {
    test('hero identifies the person and role', async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Phan Hoàng Quang Nghị');
      await expect(page.locator('#hero')).toContainText('AI Engineer Intern');
      await expect(page.locator('#hero a[href="/cv.pdf"]')).toBeVisible();
      await expect(page.locator(`#hero a[href="${lang === 'vi' ? '/vi/' : '/'}#projects"]`)).toBeVisible();
    });

    test('metric strip shows CV numbers', async ({ page }) => {
      const res = await page.goto(path);
      // final values are in the HTML itself (no-JS, crawlers)
      const html = await res!.text();
      for (const v of ['data-count-to="8.9"', 'data-count-to="36"', 'data-count-to="0.002"', 'data-count-to="0.854"', 'data-count-to="810"'])
        expect(html).toContain(v);
      const strip = page.locator('[data-metrics]');
      await strip.scrollIntoViewIfNeeded();
      for (const v of ['8.9', '+36%', '$0.002', '0.854', '810']) await expect(strip).toContainText(v, { timeout: 3000 });
    });

    test('four project cards, DA-Agent first and featured, VietNorm in progress', async ({ page }) => {
      await page.goto(path);
      const cards = page.locator('#projects [data-project-card]');
      await expect(cards).toHaveCount(4);
      await expect(cards.first()).toHaveAttribute('data-slug', 'da-agent');
      await expect(cards.first()).toHaveAttribute('data-featured', 'true');
      const vn = page.locator('[data-project-card][data-slug="vietnorm"]');
      await expect(vn).toContainText(lang === 'vi' ? 'Đang phát triển' : 'In progress');
      const prefix = lang === 'vi' ? '/vi' : '';
      await expect(cards.first().locator(`a.btn[href="${prefix}/projects/da-agent/"]`)).toBeVisible();
    });

    test('skills list the CV groups', async ({ page }) => {
      await page.goto(path);
      for (const [group, items] of Object.entries(SKILLS)) {
        const g = page.locator(`[data-skill-group="${group}"]`);
        for (const i of items) await expect(g).toContainText(i);
      }
    });

    test('contact channels and no phone number', async ({ page }) => {
      const res = await page.goto(path);
      const html = await res!.text();
      expect(html).not.toMatch(/375885651/);
      const c = page.locator('#contact');
      await expect(c.locator('a[href="mailto:bin01677952356@gmail.com"]')).toBeVisible();
      await expect(c.locator('a[href="https://github.com/qnghi13"]')).toBeVisible();
      await expect(c.locator('a[href="https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/"]')).toBeVisible();
      await expect(c.locator('a[href="/cv.pdf"]')).toBeVisible();
    });

    test('sections expose morph targets for the 3D scene', async ({ page }) => {
      await page.goto(path);
      for (const [id, m] of [['hero', 'network'], ['projects', 'cube'], ['skills', 'graph'], ['contact', 'point']])
        await expect(page.locator(`#${id}`)).toHaveAttribute('data-morph', m);
    });

    test('no horizontal scroll on a 360px phone', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(path);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(w).toBeLessThanOrEqual(360);
    });
  });
}
