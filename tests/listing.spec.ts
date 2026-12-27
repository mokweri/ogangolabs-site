import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// These use the sample articles from sanity/seed.ts. Practice articles written in
// the Studio may add to the lists, so totals are read from the page.
const rows = (page: Page) => page.locator('li[data-slug]:visible');
const chip = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name} \\d+$`) });
const chipCount = async (page: Page, name: string) =>
  Number(await chip(page, name).locator('.n').innerText());

const paths = [
  '/articles',
  '/tags',
  '/tags/fpga',
  '/hardware/zcu104',
  '/series/tilecnn',
];

for (const path of paths) {
  for (const theme of ['light', 'dark'])
    test(`${path} is accessible in the ${theme} theme`, async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('theme', value),
        theme,
      );
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });

  test(`${path} fits a 360px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
  });
}

test('one board and one tag combine, and counts follow', async ({ page }) => {
  await page.goto('/articles');
  const all = await rows(page).count();
  const zcu104 = await chipCount(page, 'ZCU104');

  await chip(page, 'ZCU104').click();
  await expect(chip(page, 'ZCU104')).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(zcu104);
  await expect(page).toHaveURL('/articles?hardware=zcu104');
  // Other boards keep their own count; tags now count only this board.
  expect(await chipCount(page, 'PYNQ-Z2')).toBeGreaterThan(0);
  expect(await chipCount(page, 'RTOS')).toBe(0);
  await expect(chip(page, 'RTOS')).toHaveCSS('opacity', '0.55');

  const both = await chipCount(page, 'HLS');
  await chip(page, 'HLS').click();
  await expect(rows(page)).toHaveCount(both);
  await expect(page).toHaveURL('/articles?hardware=zcu104&tag=hls');

  await chip(page, 'HLS').click();
  await chip(page, 'ZCU104').click();
  await expect(rows(page)).toHaveCount(all);
  await expect(page).toHaveURL('/articles');

  await page.goBack();
  await expect(rows(page)).toHaveCount(zcu104);
});

test('search looks inside articles and announces the result', async ({
  page,
}) => {
  await page.goto('/articles');
  const field = page.getByLabel('Search the articles');
  const count = page.locator('[data-count]');
  await expect(count).toHaveAttribute('aria-live', 'polite');

  // Only the body of one sample mentions this.
  await field.fill('ultraram TILES');
  await expect(count).toHaveText('1 article');
  await expect(rows(page)).toContainText('A tiling strategy');
  await expect(page).toHaveURL('/articles?q=ultraram+TILES');

  await field.fill('zzzz');
  await expect(count).toHaveText('0 articles');
  await expect(
    page.getByText(
      'Nothing matches yet. Remove a filter or try a broader word.',
    ),
  ).toBeVisible();

  await field.fill('');
  await expect(page).toHaveURL('/articles');
});

test('a shared address restores the search and filters', async ({ page }) => {
  await page.goto('/articles?q=ultraram&hardware=zcu104&tag=hls');
  await expect(page.getByLabel('Search the articles')).toHaveValue('ultraram');
  await expect(chip(page, 'HLS')).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(1);

  // Values that do not exist are ignored.
  await page.goto('/articles?tag=nonsense&page=99');
  await expect(rows(page).first()).toBeVisible();
});

test('search still covers titles when the full text cannot load', async ({
  page,
}) => {
  await page.route('**/search.json', (route) => route.abort());
  await page.goto('/articles');
  await page.getByLabel('Search the articles').fill('petalinux');
  await expect(rows(page)).toHaveCount(1);
});

test('long lists are split into pages', async ({ page }) => {
  await page.route(/\/articles(\?.*)?$/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      'data-per-page="10"',
      'data-per-page="4"',
    );
    await route.fulfill({ response, body });
  });
  await page.goto('/articles');
  const newer = page.getByRole('button', { name: 'Newer' });
  const older = page.getByRole('button', { name: 'Older' });
  await expect(rows(page)).toHaveCount(4);
  await expect(newer).toBeDisabled();
  const first = await rows(page).first().innerText();

  await older.click();
  await expect(page).toHaveURL('/articles?page=2');
  await expect(page.getByText(/^Page 2 of \d$/)).toBeVisible();
  expect(await rows(page).first().innerText()).not.toBe(first);

  // Filtering starts again from the first page.
  await chip(page, 'FPGA').click();
  await expect(page).toHaveURL('/articles?tag=fpga');
});

test('the header search button puts the cursor in the field', async ({
  page,
}) => {
  const field = page.getByLabel('Search the articles');
  for (const from of ['/', '/articles']) {
    await page.goto(from);
    await page.getByRole('link', { name: 'Search articles' }).click();
    await expect(field).toBeFocused();
  }
});

test('tag and board pages list their own articles', async ({ page }) => {
  await page.goto('/tags');
  const current = page.locator('.chip[aria-current="page"]');
  await expect(current).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /^https:\/\/ogangolabs\.com\/tags\/[\w-]+$/,
  );

  await page.getByRole('link', { name: /^PYNQ-Z2 \d+$/ }).click();
  await expect(page).toHaveURL('/hardware/pynq-z2');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('PYNQ-Z2');
  await expect(page.locator('.log-row')).toHaveCount(
    Number(await current.locator('.n').innerText()),
  );
});

test('a series shows published and planned parts in order', async ({
  page,
}) => {
  await page.goto('/series/tilecnn');
  await expect(page.getByText('2 of 4 parts published')).toBeVisible();
  const parts = page.locator('main ol > li');
  await expect(parts).toHaveCount(4);
  await expect(parts.nth(0)).toContainText('Why the layers disagree');
  await expect(parts.nth(1)).toContainText('A tiling strategy');
  await expect(parts.nth(2)).toContainText('Not published yet');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every article is listed and no dead controls show', async ({
    page,
  }) => {
    await page.goto('/articles');
    await expect(page.locator('.log-row').last()).toBeVisible();
    await expect(page.getByLabel('Search the articles')).toBeHidden();
  });
});
