import { expect, test } from '@playwright/test';

const product = {
  id: 1,
  title: 'Test bag',
  price: 10,
  description: '',
  category: 'bags',
  image: 'data:,',
  rating: { rate: 5, count: 1 },
};

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: [product] }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
});

test('keeps the product after reload', async ({ page }) => {
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Test bag' })).toBeVisible();
  await expect(page.getByText('Total: $10.00')).toBeVisible();
});

test('keeps the changed quantity after reload', async ({ page }) => {
  await page.getByLabel('Quantity').fill('3');
  await page.reload();
  await expect(page.getByLabel('Quantity')).toHaveValue('3');
  await expect(page.getByText('Total: $30.00')).toBeVisible();
});

test('keeps the cart empty after removal and reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.reload();
  await expect(page.getByText('Корзина пуста')).toBeVisible();
});
