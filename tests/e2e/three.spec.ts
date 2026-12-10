import { test, expect } from '@playwright/test';

test('3D scene loads after the page, never before content', async ({ page }) => {
  const order: string[] = [];
  page.on('request', (r) => { if (/\/_astro\/scene\.[^/]*\.js/.test(r.url())) order.push('scene'); });
  page.on('load', () => order.push('load'));
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('canvas#neural')).toBeAttached({ timeout: 10_000 });
  await page.waitForFunction(() => (window as any).__neural?.ready === true);
  expect(order.indexOf('load')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('scene')).toBeGreaterThan(order.indexOf('load'));
  expect(['low', 'high']).toContain(await page.evaluate(() => (window as any).__neural.tier));
  expect(errors).toEqual([]);
});

test('reduced motion renders a static frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__neural?.ready === true);
  expect(await page.evaluate(() => (window as any).__neural.tier)).toBe('static');
  const frames = await page.evaluate(() => (window as any).__neural.frames());
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => (window as any).__neural.frames())).toBe(frames);
});

test('without WebGL the static fallback stays and nothing breaks', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test override
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null;
      return orig.call(this, type, ...rest);
    };
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForTimeout(1500);
  await expect(page.locator('canvas#neural')).toHaveCount(0);
  await expect(page.locator('#hero-visual svg')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#hero a[href="/cv.pdf"]')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__neural.tier)).toBe('off');
  expect(errors).toEqual([]);
});

test('scrolling to contact morphs the scene', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__neural?.ready === true);
  expect(await page.evaluate(() => (window as any).__neural.state())).toEqual({ index: 0, t: 0 });
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const s = await page.evaluate(() => (window as any).__neural.state());
  expect(s.index + s.t).toBeGreaterThan(2.5);
});

test.describe('phones', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('3D waits for the first interaction, then loads', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(2500);
    await expect(page.locator('canvas#neural')).toHaveCount(0);
    await page.mouse.wheel(0, 400);
    await page.evaluate(() => window.scrollBy(0, 300));
    await expect(page.locator('canvas#neural')).toBeAttached({ timeout: 10_000 });
    expect(await page.evaluate(() => (window as any).__neural.tier)).toBe('low');
  });

  test('no WebGL context is created before the first interaction', async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__glCalls = 0;
      const orig = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error test override
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) (window as any).__glCalls++;
        return orig.call(this, type, ...rest);
      };
    });
    await page.goto('/');
    await page.waitForTimeout(2000);
    expect(await page.evaluate(() => (window as any).__glCalls)).toBe(0);
  });
});

test('losing the WebGL context falls back to the static visual', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__neural?.ready === true);
  await page.evaluate(() => {
    const c = document.querySelector('canvas#neural') as HTMLCanvasElement;
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.locator('canvas#neural')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/has-webgl/);
  await expect(page.locator('#hero-visual svg')).toBeVisible();
  expect(errors).toEqual([]);
});
