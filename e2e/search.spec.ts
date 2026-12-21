import test, { expect } from '@playwright/test';
import type { Character, CharacterPage } from '../src/services/characterService';

const morty: Character = {
  id: 1,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: '',
  episode: [],
  url: '',
  created: '',
};

test.beforeEach(async ({ page }) => {
  await page.route(/\/api\/character\?/, async (route) => {
    const url = new URL(route.request().url());
    const name = url.searchParams.get('name')?.toLowerCase();
    const results = !name || morty.name.toLowerCase().includes(name) ? [morty] : [];

    const response: CharacterPage = {
      info: { count: results.length, pages: 1, next: null, prev: null },
      results,
    };

    await route.fulfill({ json: response });
  });
});

test('search', async ({ page }) => {
  await page.goto('/page/1');
  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });

  await searchBox.fill('Morty');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/page\/1\?search=Morty$/);
  await expect(searchBox).toHaveValue('Morty');
  await expect(page.getByRole('link', { name: 'View details for Morty Smith' })).toBeVisible();
});
