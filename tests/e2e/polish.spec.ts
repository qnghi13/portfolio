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
    for (const path of ['/projects/legal-rag/', '/vi/projects/legal-rag/', '/projects/vietnorm/', '/vi/projects/medical-rag/']) {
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

test('one pill slides under the active nav link and hides in the hero', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  const pill = nav.locator('[data-nav-pill]');
  await expect(pill).toHaveCount(1);
  await expect(pill).toHaveCSS('opacity', '0');

  const aligned = async (id: string) => {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(nav.locator(`a[data-nav="${id}"]`)).toHaveAttribute('aria-current', 'location');
    await expect(pill).toHaveCSS('opacity', '1');
    await expect.poll(async () => {
      const [p, l] = await Promise.all([pill.boundingBox(), nav.locator(`a[data-nav="${id}"]`).boundingBox()]);
      return p && l ? Math.abs(p.x - l.x) + Math.abs(p.width - l.width) : 999;
    }).toBeLessThan(2);
  };
  await aligned('skills');
  await aligned('contact');
  await aligned('projects');
});

test('an odd last metric spans the full row on phones instead of sitting alone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const dl = page.locator('[data-slug="da-agent"] dl');
  const boxes = dl.locator(':scope > div');
  await expect(boxes).toHaveCount(3);
  const [d, last] = await Promise.all([dl.boundingBox(), boxes.nth(2).boundingBox()]);
  expect(Math.abs(d!.width - last!.width)).toBeLessThan(2);
});

test.describe('small phones (320px)', () => {
  test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });

  test('the contact email is shown in full', async ({ page }) => {
    await page.goto('/');
    const email = page.locator('#contact a[href^="mailto:"] span');
    const [sw, cw] = await email.evaluate((el) => [el.scrollWidth, el.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test('hero GitHub and LinkedIn icons stay on one row', async ({ page }) => {
    await page.goto('/');
    const [gh, li] = await Promise.all([
      page.locator('#hero a[aria-label="GitHub"]').boundingBox(),
      page.locator('#hero a[aria-label="LinkedIn"]').boundingBox(),
    ]);
    expect(Math.abs(gh!.y - li!.y)).toBeLessThan(2);
  });
});

for (const width of [1440, 768, 390]) {
  test(`project metric rows fill the width (no lone box) at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const slug of ['da-agent', 'vietnorm', 'medical-rag', 'legal-rag', 'fall-detection']) {
      await page.goto(`/projects/${slug}/`);
      const gap = await page.locator('[data-project-metrics]').evaluate((dl) => {
        const d = dl.getBoundingClientRect();
        const last = (dl.lastElementChild as HTMLElement).getBoundingClientRect();
        return Math.abs(d.right - last.right);
      });
      expect(gap, slug).toBeLessThan(2);
    }
  });
}

test.describe('mobile menu keyboard', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test('opening moves focus into the menu; Escape closes it and returns focus', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#menu-btn');
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await expect(page.locator('#mobile-menu a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(btn).toBeFocused();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
  });
});

test('no page scrolls sideways on a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const paths = ['/', '/vi/', '/404'];
  for (const s of ['da-agent', 'vietnorm', 'medical-rag', 'legal-rag', 'fall-detection']) paths.push(`/projects/${s}/`, `/vi/projects/${s}/`);
  for (const p of paths) {
    await page.goto(p);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0);
  }
});

test('side-by-side project cards start their titles on the same line', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const top = (slug: string) => page.locator(`[data-project-card][data-slug="${slug}"] h3`).evaluate((h) => h.getBoundingClientRect().top - h.closest('[data-project-card]')!.getBoundingClientRect().top);
  expect(Math.abs((await top('vietnorm')) - (await top('medical-rag')))).toBeLessThan(1);
});
