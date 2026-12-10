import { test, expect } from '@playwright/test';

test('vi page declares its language and alternates', async ({ page }) => {
  await page.goto('/vi/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://qnghi13.cv/');
  await expect(page.locator('link[rel="alternate"][hreflang="vi"]')).toHaveAttribute('href', 'https://qnghi13.cv/vi/');
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://qnghi13.cv/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://qnghi13.cv/vi/');
});

test('language switch goes to the same page in the other language', async ({ page }) => {
  await page.goto('/vi/');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: 'VI', exact: true }).click();
  await expect(page).toHaveURL(/\/vi\/?$/);
});

test('nav links to sections and the CV', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('header nav');
  for (const id of ['projects', 'skills', 'about', 'contact'])
    await expect(nav.locator(`a[href="/#${id}"]`).first()).toBeAttached();
  const cv = page.locator('header a[href="/cv.pdf"]').first();
  await expect(cv).toHaveAttribute('download', /.+/);
});

test('mobile menu toggles', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const btn = page.getByRole('button', { name: 'Menu' });
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-menu a[href="/#projects"]')).toBeVisible();
});

test('unknown path returns 404 page', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');
});
