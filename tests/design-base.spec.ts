import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  '/',
  '/about',
  '/subscribe',
  '/check-your-inbox',
  '/subscribed',
  '/does-not-exist',
];

const useDarkTheme = (page: Page) =>
  page.addInitScript(() => localStorage.setItem('theme', 'dark'));

for (const path of pages) {
  for (const theme of ['light', 'dark']) {
    test(`${path} is accessible in the ${theme} theme`, async ({ page }) => {
      if (theme === 'dark') await useDarkTheme(page);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });
  }

  test(`${path} does not scroll sideways at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(width).toBe(360);
  });
}

test('an unknown address shows the 404 page', async ({ page }) => {
  const response = await page.goto('/does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'This trace goes nowhere.',
  );
});

test('first visit is light even when the device prefers dark', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the theme button switches, relabels and is remembered', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(
    page.getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible();
});

test('a saved dark theme is set before the page is drawn', async ({ page }) => {
  await useDarkTheme(page);
  // Without the external scripts, only the inline one in <head> can set the theme.
  await page.route('**/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('focus is visible on the Canopy field', async ({ page }) => {
  for (const [path, selector] of [
    ['/', '.hero-id a'],
    ['/', '.dispatch h2 a'],
    ['/subscribe', '#email'],
  ]) {
    await page.goto(path);
    const target = page.locator(selector).first();
    await page.keyboard.press('Tab');
    await target.focus();
    await expect(target).toHaveCSS('outline-style', 'solid');
    await expect(target).toHaveCSS('outline-color', 'rgb(242, 140, 75)');
  }
});

test('board drawings fill their frame', async ({ page }) => {
  await page.goto('/hardware/zcu104');
  const board = page.locator('svg:has(> use)').first();
  const frame = (await board.boundingBox())!;
  const drawing = (await board.locator('use').boundingBox())!;
  const centre = (box: typeof frame) => box.x + box.width / 2;
  expect(Math.abs(centre(frame) - centre(drawing))).toBeLessThan(5);
  expect(drawing.width / frame.width).toBeGreaterThan(0.9);
});

test('the phone menu works by keyboard', async ({ page }, { project }) => {
  test.skip(project.name !== 'phone', 'The menu is part of the phone layout');
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('navigation', { name: 'Menu' });
  await expect(menu).toBeHidden();

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);

  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link', { name: 'Articles' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the main links are still reachable', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('link', { name: 'Articles', exact: true }),
    ).toBeVisible();
  });
});

test('content fills most of a 1920px laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/articles');
  const list = (await page.locator('main ul').boundingBox())!;
  expect(list.width).toBeGreaterThan(1500);

  await page.goto('/articles/a-tiling-strategy-for-the-accelerator');
  const text = (await page.locator('.prose').boundingBox())!;
  expect(text.width).toBeGreaterThan(1300);
});
