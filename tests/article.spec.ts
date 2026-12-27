import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Two of the sample articles from sanity/seed.ts.
const full = '/articles/a-tiling-strategy-for-the-accelerator';
const plain = '/articles/recovering-a-failing-petalinux-sd-card';

test.beforeEach(({ page }) =>
  page.route(/youtube|giscus\.app/, (route) => route.fulfill({ body: '' })),
);

for (const path of [full, plain]) {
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
    // Chart values must stay inside the chart.
    for (const value of await page.locator('.chart .value').all()) {
      const box = (await value.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(341);
    }
  });

  test(`${path} has no repeated ids`, async ({ page }) => {
    await page.goto(path);
    const ids = await page.evaluate(() =>
      [...document.querySelectorAll('[id]')].map((element) => element.id),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
}

test('the contents list leads to every section', async ({ page }, info) => {
  await page.goto(full);
  const contents = page.getByRole('navigation', { name: 'In this article' });
  if (info.project.name === 'phone') {
    await expect(contents).toBeHidden();
    return;
  }
  for (const link of await contents.getByRole('link').all()) {
    const target = (await link.getAttribute('href'))!;
    await expect(page.locator(target)).toHaveText(await link.innerText());
  }
  await contents.getByRole('link', { name: 'The results' }).click();
  await expect(page.locator('#the-results')).toBeInViewport();
});

test('code can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(full);
  const button = page.getByRole('button', { name: 'Copy' });
  await button.click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('tile_row: for (int r = 0; r < ROWS; r += TR) {\n');
  await expect(button).toBeVisible();
});

test('YouTube is contacted only after pressing play', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/youtube|ytimg|google/.test(request.url()))
      requests.push(request.url());
  });
  await page.goto(full);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);

  await page.getByRole('button', { name: 'Play the video' }).first().click();
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?autoplay=1$/,
  );
});

test('photos load', async ({ page }) => {
  await page.goto(full);
  const photo = page.locator('.prose img').first();
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test('a part of a series links to its neighbours', async ({ page }) => {
  await page.goto(full);
  await expect(page).toHaveTitle(
    'TileCNN, part 2: A tiling strategy for the accelerator | Ogango Labs',
  );
  await expect(
    page.getByRole('link', { name: 'Part 2 of 4 in TileCNN' }),
  ).toHaveAttribute('href', '/series/tilecnn');
  const parts = page.getByRole('navigation', { name: 'TileCNN series' });
  await expect(parts).toContainText('Next, part 3');
  await parts.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Why the layers disagree',
  );
});

test('an article without a series, video or files leaves them out', async ({
  page,
}) => {
  await page.goto(plain);
  await expect(page.getByRole('navigation', { name: /series/ })).toHaveCount(0);
  await expect(page.getByText('Files for this build')).toHaveCount(0);
  await expect(page.locator('[data-video]')).toHaveCount(0);
  await expect(page.getByText('done? Get an email')).toBeVisible();
});
