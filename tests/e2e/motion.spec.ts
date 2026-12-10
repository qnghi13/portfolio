import { test, expect } from '@playwright/test';

const gpa = '[data-metrics] [data-count-to="8.9"]';

test('metric counters count up when scrolled into view', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.documentElement.classList.contains('js-motion'));
  await expect(page.locator(gpa)).toHaveText('0.0');
  await page.locator('[data-metrics]').scrollIntoViewIfNeeded();
  await expect(page.locator(gpa)).toHaveText('8.9', { timeout: 2500 });
});

test('reduced motion shows final numbers and no tilt', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator(gpa)).toHaveText('8.9');
  const card = page.locator('[data-project-card][data-slug="da-agent"]');
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.2);
  await page.waitForTimeout(300);
  expect(await card.evaluate((el) => el.style.transform)).toBe('');
  // revealed content is visible without animation
  await expect(page.locator('#skills [data-reveal]').first()).toHaveCSS('opacity', '1');
});

test('project cards tilt toward the pointer on desktop', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-project-card][data-slug="da-agent"]');
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.1);
  await expect.poll(() => card.evaluate((el) => el.style.transform)).toMatch(/rotateX\(.+\) rotateY\(.+\)/);
  await page.mouse.move(5, 5);
  await expect.poll(() => card.evaluate((el) => el.style.transform)).toMatch(/rotateX\(0deg\) rotateY\(0deg\)|^$/);
});

test('revealed sections become visible on scroll', async ({ page }) => {
  await page.goto('/');
  const el = page.locator('#contact [data-reveal]').first();
  await el.scrollIntoViewIfNeeded();
  await expect(el).toHaveCSS('opacity', '1', { timeout: 2500 });
});
