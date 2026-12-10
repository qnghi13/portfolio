import { test, expect } from '@playwright/test';
// Runs only against the build made with PUBLIC_YT_ID (see playwright.config.ts project "youtube").
test('youtube facade shows a thumbnail and loads the player on click', async ({ page }) => {
  await page.goto('/projects/da-agent/');
  const facade = page.locator('[data-youtube]');
  await expect(facade).toBeVisible();
  await expect(facade.locator('img')).toHaveAttribute('src', 'https://i.ytimg.com/vi/TESTID12345/hqdefault.jpg');
  await expect(page.locator('iframe')).toHaveCount(0);
  await facade.getByRole('button').click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/TESTID12345\?autoplay=1/);
});
