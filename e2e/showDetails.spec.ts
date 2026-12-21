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
