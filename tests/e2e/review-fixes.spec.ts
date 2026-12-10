import { test, expect } from '@playwright/test';

test('reduced motion: 3D dims once the hero is out of view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__neural?.ready === true);
  await page.evaluate(() => document.getElementById('skills')!.scrollIntoView());
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector('.neural-wrap')!).opacity))).toBeLessThanOrEqual(0.4);
});

test('nav click lands the section just below the fixed nav', async ({ page }) => {
  await page.goto('/');
  await page.locator('header nav a[href="/#skills"]').click();
  await expect.poll(async () => Math.round(await page.evaluate(() => document.getElementById('skills')!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThanOrEqual(90);
  expect(await page.evaluate(() => document.getElementById('skills')!.getBoundingClientRect().top)).toBeGreaterThanOrEqual(70);
});

test('404 page has no canonical/alternates and its language links go home', async ({ page }) => {
  await page.goto('/does-not-exist');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'VI', exact: true })).toHaveAttribute('href', '/vi/');
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute('href', '/');
});
