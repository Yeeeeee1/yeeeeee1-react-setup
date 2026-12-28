import { test, expect } from '@playwright/test';

test.describe('404 page', () => {
  const wrongUrl = '/bad-url';
  const wrongUrl2 = '/bad-url/with/segments';

  test('should display 404 page when navigating to a wrong URL', async ({ page }) => {
    await page.goto(wrongUrl);
    await expect(page).toHaveURL(wrongUrl);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');

    await page.getByRole('link', { name: 'Back to the character catalog' }).click();
    await expect(page).toHaveURL((url) => {
      return url.pathname === '/page/1';
    });
  });

  test('should display 404 page when navigating to a wrong URL with segments', async ({ page }) => {
    await page.goto(wrongUrl2);
    await expect(page).toHaveURL(wrongUrl2);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');

    await page.getByRole('link', { name: 'Back to the character catalog' }).click();
    await expect(page).toHaveURL((url) => {
      return url.pathname === '/page/1';
    });
  });

  test('should stay on reload', async ({ page }) => {
    await page.goto(wrongUrl);
    await expect(page).toHaveURL(wrongUrl);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');

    await page.reload();
    await expect(page).toHaveURL(wrongUrl);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');
  });

  test('should stay on reload with segmented URL', async ({ page }) => {
    await page.goto(wrongUrl2);
    await expect(page).toHaveURL(wrongUrl2);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');

    await page.reload();
    await expect(page).toHaveURL(wrongUrl2);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Page not found');
  });
});
