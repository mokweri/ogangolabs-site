import { expect, test } from '@playwright/test';

const article = '/articles/a-tiling-strategy-for-the-accelerator';

const themeFile = 'https://ogangolabs.com/comments/*.css';

test('comments load only near the end, with the right settings', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('giscus.app')) requests.push(request.url());
  });
  // Stands in for Giscus: puts a frame in the box and shows the settings it got.
  await page.route('https://giscus.app/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `const frame = document.createElement('iframe');
        document.querySelector('.giscus').append(frame);
        window.received = { ...document.currentScript.dataset };
        const send = frame.contentWindow.postMessage;
        frame.contentWindow.postMessage = (message) => (window.sent = message);`,
    }),
  );
  await page.route(themeFile, (route) =>
    route.fulfill({
      body: '',
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto(article);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);

  await page
    .getByRole('heading', { name: 'Comments' })
    .scrollIntoViewIfNeeded();
  await expect.poll(() => requests.length).toBe(1);
  await expect
    .poll(() => page.evaluate(() => (window as any).received))
    .toMatchObject({
      repo: 'mokweri/ogangolabs-site',
      term: article,
      mapping: 'specific',
      theme: expect.stringMatching(/\/comments\/light\.css$/),
    });

  // The theme button reaches the comments too.
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('[data-theme-button]')!.click(),
  );
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).sent?.giscus.setConfig.theme),
    )
    .toMatch(/\/comments\/dark\.css$/);
});

test('a reader coming back from signing in gets the comments at once', async ({
  page,
}) => {
  let loaded = false;
  await page.route('https://giscus.app/**', (route) => {
    loaded = true;
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  await page.goto(`${article}?giscus=session`);
  await expect.poll(() => loaded).toBe(true);
});

test('the comment themes use the site colours', async ({ request }) => {
  for (const [theme, link] of [
    ['light', '#a84300'],
    ['dark', '#f28c4b'],
  ]) {
    const css = await (await request.get(`/comments/${theme}.css`)).text();
    expect(css).toContain(`--color-accent-fg: ${link};`);
    expect(css).not.toContain('undefined');
  }
});

test('comments stay readable when our theme cannot be loaded', async ({
  page,
}) => {
  await page.route(themeFile, (route) => route.fulfill({ status: 404 }));
  await page.route('https://giscus.app/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: 'window.received = { ...document.currentScript.dataset };',
    }),
  );
  await page.goto(article);
  await page
    .getByRole('heading', { name: 'Comments' })
    .scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => (window as any).received?.theme))
    .toBe('light');
});
