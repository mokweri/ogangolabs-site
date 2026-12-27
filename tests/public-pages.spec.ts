import { expect, test } from '@playwright/test';

test('public pages do not load the Studio or React', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script')
      scripts.push(response.text());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const code = (await Promise.all(scripts)).join('');
  expect(code).not.toMatch(/react|sanity/i);
  expect(code.length).toBeLessThan(20_000);
});
