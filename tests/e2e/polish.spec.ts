import { test, expect, type Page } from '@playwright/test';

async function overflowingMetrics(page: Page, selector: string) {
  expect(await page.locator(selector).count()).toBeGreaterThan(0);
  return page.$$eval(selector, (els) =>
    els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent?.trim()),
  );
}

for (const width of [1280, 1024, 768, 390]) {
  test(`metric values stay inside their boxes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/vi/']) {
      await page.goto(path);
      expect(await overflowingMetrics(page, '[data-project-card] [data-metric-value]')).toEqual([]);
    }
    for (const path of ['/projects/legal-rag/', '/vi/projects/legal-rag/']) {
      await page.goto(path);
      expect(await overflowingMetrics(page, '[data-project-metrics] [data-metric-value]')).toEqual([]);
    }
  });
}

test('nav highlights the section in view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await expect(nav.locator('a[href="/#skills"]')).toHaveAttribute('aria-current', 'location');
  await expect(nav.locator('a[data-nav][aria-current]')).toHaveCount(1);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(nav.locator('a[href="/#contact"]')).toHaveAttribute('aria-current', 'location');
  await expect(nav.locator('a[data-nav][aria-current]')).toHaveCount(1);
});
