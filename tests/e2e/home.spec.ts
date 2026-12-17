import { test, expect } from '@playwright/test';

const SKILLS: Record<string, string[]> = {
  programming: ['Python', 'SQL', 'C++'],
  llm: ['LangGraph', 'RAG', 'Tool calling', 'Prompt engineering', 'LLM evaluation (Ragas)'],
  ml: ['PyTorch', 'Hugging Face', 'LLM fine-tuning (QLoRA)', 'Scikit-learn', 'Pandas', 'NumPy'],
  backend: ['FastAPI', 'PostgreSQL', 'DuckDB'],
  mlops: ['Docker', 'vLLM', 'GitHub Actions (CI/CD)', 'OpenTelemetry', 'Git'],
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
      for (const v of ['data-count-to="8.9"', 'data-count-to="36"', 'data-count-to="0.002"', 'data-count-to="84"', 'data-count-to="810"'])
        expect(html).toContain(v);
      const strip = page.locator('[data-metrics]');
      await strip.scrollIntoViewIfNeeded();
      for (const v of ['8.9', '+36%', '$0.002', '84%', '810']) await expect(strip).toContainText(v, { timeout: 3000 });
    });

    test('CV projects first (DA-Agent featured), older ones under other projects', async ({ page }) => {
      await page.goto(path);
      const cards = page.locator('#projects [data-main-projects] [data-project-card]');
      expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute('data-slug')))).toEqual(['da-agent', 'vietnorm', 'medical-rag']);
      await expect(cards.first()).toHaveAttribute('data-featured', 'true');
      const other = page.locator('#projects [data-other-projects] [data-project-card]');
      expect(await other.evaluateAll((els) => els.map((e) => e.getAttribute('data-slug')))).toEqual(['legal-rag', 'fall-detection']);
      await expect(page.locator('#projects')).not.toContainText(lang === 'vi' ? 'Đang phát triển' : 'In progress');
      const vn = page.locator('[data-project-card][data-slug="vietnorm"]');
      await expect(vn.locator('a[href="https://huggingface.co/spaces/qnghi13/VietNorm"]')).toBeVisible();
      const med = page.locator('[data-project-card][data-slug="medical-rag"]');
      await expect(med.locator('a[href*="github.com"]')).toHaveCount(0);
      await expect(med).toContainText(lang === 'vi' ? 'Nhóm 4 người' : 'Team of 4');
      const prefix = lang === 'vi' ? '/vi' : '';
      await expect(cards.first().locator(`a.btn[href="${prefix}/projects/da-agent/"]`)).toBeVisible();
    });

    test('portrait in About and a small avatar in the hero', async ({ page }) => {
      await page.goto(path);
      const portrait = page.locator('#about [data-portrait] img');
      await portrait.scrollIntoViewIfNeeded();
      await expect(portrait).toBeVisible();
      await expect(portrait).toHaveAttribute('alt', /Phan Hoàng Quang Nghị/);
      await expect(portrait).toHaveAttribute('src', /\.webp/);
      await expect.poll(() => portrait.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      await page.evaluate(() => scrollTo(0, 0));
      const avatar = page.locator('#hero [data-avatar] img');
      await expect(avatar).toBeVisible();
      await expect.poll(() => avatar.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      const box = await avatar.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(64);
    });

    test('about text matches the new CV', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('#about')).toContainText('VietNorm');
      await expect(page.locator('#about')).toContainText('84%');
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
