import test, { expect } from '@playwright/test';
import type { CharacterPage } from '../src/services/characterService';

const listResponse: CharacterPage = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [
    {
      id: 1,
      name: 'Character 1',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Unknown',
      origin: { name: 'Unknown', url: '' },
      location: { name: 'Unknown', url: '' },
      image: '',
      episode: [],
      url: '',
      created: '',
    },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route(/\/api\/character\?/, async (route) => {
    await route.fulfill({ json: listResponse });
  });

  await page.route(/\/api\/character\/1$/, (route) =>
    route.fulfill({ json: listResponse.results[0] }),
  );
});

test('show details', async ({ page }) => {
  await page.goto('/page/1');

  const characterLink = page.getByRole('link', {
    name: 'View details for Character 1',
  });
  await characterLink.click();

  await expect(page).toHaveURL(/\/page\/1\/character\/1\?search=/);
  await expect(
    page.getByTestId('detail').getByRole('heading', { name: 'Character 1' }),
  ).toBeVisible();
});

test('closing should save url', async ({ page }) => {
  await page.goto('/page/1?search=Character');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });

  await page
    .getByRole('link', {
      name: 'View details for Character 1',
    })
    .click();

  const detail = page.getByRole('region', { name: 'Character details' });
  await detail
    .getByRole('button', {
      name: 'Close character details',
    })
    .click();

  await expect(page).toHaveURL('/page/1?search=Character');
  await expect(detail).toBeHidden();
  await expect(searchBox).toHaveValue('Character');
});

test('details should stay on reload', async ({ page }) => {
  const detailUrl = '/page/1/character/1?search=Character';

  await page.goto(detailUrl);
  const detail = page.getByTestId('detail');

  await expect(detail.getByRole('heading', { name: 'Character 1' })).toBeVisible();

  await page.reload();

  await expect(page).toHaveURL(detailUrl);
  await expect(detail.getByRole('heading', { name: 'Character 1' })).toBeVisible();
});

test('should be loading', async ({ page }) => {
  await page.unroute(/\/api\/character\/1$/);
  await page.route(/\/api\/character\/1$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.fulfill({ json: listResponse.results[0] });
  });

  await page.goto('/page/1');
  await page
    .getByRole('link', {
      name: 'View details for Character 1',
    })
    .click();

  await expect(page.getByText('Loading character details...')).toBeVisible();
  await expect(
    page.getByTestId('detail').getByRole('heading', { name: 'Character 1' }),
  ).toBeVisible();
});
