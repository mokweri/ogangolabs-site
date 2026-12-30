import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

const article = '/articles/a-tiling-strategy-for-the-accelerator';

const meta = (page: Page, property: string) =>
  page.locator(`meta[property="${property}"]`).getAttribute('content');

for (const path of [
  '/',
  '/articles',
  '/tags',
  '/about',
  '/subscribe',
  '/hardware/zcu104',
  '/series/tilecnn',
  article,
])
  test(`${path} has its own address and share image`, async ({
    page,
    request,
  }) => {
    await page.goto(path);
    const address = new URL((await meta(page, 'og:url'))!);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      address.href,
    );
    if (path !== '/tags') expect(address.pathname).toBe(path);

    const image = new URL((await meta(page, 'og:image'))!);
    const response = await request.get(image.pathname);
    expect(response.status()).toBe(200);
    // A PNG states its size in bytes 16 to 23.
    const png = await response.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(300_000);
  });

test('an article states its date, title and summary', async ({ page }) => {
  await page.goto(article);
  expect(await meta(page, 'og:type')).toBe('article');
  expect(await meta(page, 'og:title')).toContain('TileCNN, part 2');
  expect(await meta(page, 'og:description')).toContain('Runs an image');
  expect(await meta(page, 'article:published_time')).toMatch(/^\d{4}-/);
});

test('the feed lists every article, newest first', async ({
  page,
  request,
}) => {
  const xml = await (await request.get('/rss.xml')).text();
  await page.goto('/articles');
  await expect(
    page.locator('link[type="application/rss+xml"]'),
  ).toHaveAttribute('href', '/rss.xml');

  const feed = await page.evaluate((source) => {
    const parsed = new DOMParser().parseFromString(source, 'text/xml');
    return {
      broken: parsed.querySelector('parsererror') !== null,
      paths: [...parsed.querySelectorAll('item > link')].map(
        (link) => new URL(link.textContent).pathname,
      ),
      dates: [...parsed.querySelectorAll('pubDate')].map((date) =>
        Date.parse(date.textContent),
      ),
    };
  }, xml);
  expect(feed.broken).toBe(false);
  expect(feed.paths).toHaveLength(await page.locator('li[data-slug]').count());
  expect(feed.paths).toContain(article);
  expect(feed.dates).toEqual([...feed.dates].sort((a, b) => b - a));
});

test('the sitemap leaves out the Studio', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap: https:\/\/.+\/sitemap-index\.xml/);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain(article);
  expect(sitemap).not.toContain('studio');
  expect(sitemap).not.toContain('check-your-inbox');
  expect(sitemap).not.toContain('subscribed');
});

test('the key result is fully inside the share image', async ({ request }) => {
  const png = await (await request.get(`/share${article}.png`)).body();
  const { data, info } = await sharp(png)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Rows that hold the light green of the number, #93d3aa.
  const rows: number[] = [];
  for (let i = 0; i < data.length; i += 3)
    if (
      Math.abs(data[i] - 0x93) < 12 &&
      Math.abs(data[i + 1] - 0xd3) < 12 &&
      Math.abs(data[i + 2] - 0xaa) < 12
    )
      rows.push(Math.floor(i / 3 / info.width));
  expect(rows.length).toBeGreaterThan(2000);
  expect(rows.at(-1)!).toBeLessThan(560);
});

test('search engines may list pages, but not the 404 or sign-up pages', async ({
  page,
}) => {
  await page.goto(article);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  for (const hidden of [
    '/does-not-exist',
    '/check-your-inbox',
    '/subscribed',
  ]) {
    await page.goto(hidden);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
  }
});
