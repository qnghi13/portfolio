import { test, expect } from '@playwright/test';
// Runs only against the build made with PUBLIC_YT_ID (see playwright.config.ts project "youtube").
test('youtube facade shows a thumbnail and loads the player on click', async ({ page }) => {
  // TESTID12345 has no HD thumbnail: the facade must fall back to the 480x360 one.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
  await page.route('https://i.ytimg.com/**', (r) =>
    r.request().url().includes('maxresdefault') ? r.fulfill({ status: 404 }) : r.fulfill({ contentType: 'image/png', body: png }),
  );
  await page.goto('/projects/da-agent/');
  const facade = page.locator('[data-youtube]');
  await facade.scrollIntoViewIfNeeded();
  await expect(facade).toBeVisible();
  await expect(facade.locator('img')).toHaveAttribute('src', 'https://i.ytimg.com/vi/TESTID12345/hqdefault.jpg');
  await expect(page.locator('iframe')).toHaveCount(0);
  await facade.getByRole('button').click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/TESTID12345\?autoplay=1/);
});
