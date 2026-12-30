import { expect, test } from '@playwright/test';

test('home shows the newest article in the hero and five in the log', async ({
  page,
}) => {
  await page.goto('/');
  const log = page.locator('section.log .log-row');
  await expect(log).toHaveCount(5);
  const newest = await log.first().getByRole('heading').innerText();
  await expect(page.locator('.dispatch h2')).toHaveText(newest);
  await expect(page.getByLabel('Announcement')).toContainText('New video');
});

test('the hero panel does not move for readers who prefer less motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.dispatch')).toHaveCSS('animation-name', 'none');
});

test('About shows the portrait, story and email from the Studio', async ({
  page,
}) => {
  await page.goto('/about');
  await expect(page.getByAltText('Obed')).toBeVisible();
  await expect(page.locator('main a[href^="mailto:"]')).toBeVisible();
});

test('About keeps the portrait and the words together', async ({ page }) => {
  await page.goto('/about');
  const photo = (await page.getByAltText('Obed').boundingBox())!;
  const words = (await page
    .getByRole('heading', { name: 'I’m Obed.' })
    .boundingBox())!;
  const beside = words.x - (photo.x + photo.width);
  const below = words.y - (photo.y + photo.height);
  const gap = beside > 0 ? beside : below;
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThanOrEqual(60);
});

test.describe('subscribing', () => {
  const endpoint = /buttondown\.com\/api\/emails\/embed-subscribe\//;

  test('explains a missing or mistyped address and sends nothing', async ({
    page,
  }) => {
    let sent = false;
    await page.route(endpoint, (route) => {
      sent = true;
      return route.abort();
    });
    await page.goto('/subscribe');
    const field = page.getByLabel('Email address');
    const button = page.getByRole('main').getByRole('button', {
      name: 'Subscribe',
    });

    await button.click();
    await expect(page.getByText('Enter your email address.')).toBeVisible();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');

    await field.fill('obed@');
    await expect(page.getByText('Enter your email address.')).toBeHidden();
    await button.click();
    await expect(page.getByText('Check the address.')).toBeVisible();
    expect(sent).toBe(false);
  });

  test('sends a valid address to Buttondown', async ({ page }) => {
    let body: string | null = null;
    await page.route(endpoint, (route) => {
      body = route.request().postData();
      return route.fulfill({ contentType: 'text/html', body: 'Thank you' });
    });
    await page.goto('/subscribe');
    await page.getByLabel('Email address').fill(' reader@example.com ');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Thank you')).toBeVisible();
    expect(body).toBe('email=reader%40example.com&embed=1');
  });
});
