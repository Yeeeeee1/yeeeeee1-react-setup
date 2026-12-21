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

    const pageNumber = Number(url.searchParams.get('page') ?? '1');
    const pageCount = name ? 1 : 2;

    const response: CharacterPage = {
      info: {
        count: name ? results.length : 2,
        pages: pageCount,
        next:
          pageNumber < pageCount
            ? `https://rickandmortyapi.com/api/character?page=${pageNumber + 1}`
            : null,
        prev:
          pageNumber > 1
            ? `https://rickandmortyapi.com/api/character?page=${pageNumber - 1}`
            : null,
      },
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

test('should save search on reload', async ({ page }) => {
  await page.goto('/page/1');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });
  await searchBox.fill('Morty');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.reload();

  await expect(page).toHaveURL(/\/page\/1\?search=Morty$/);
  await expect(searchBox).toHaveValue('Morty');
  await expect(page.getByRole('link', { name: 'View details for Morty Smith' })).toBeVisible();
});

test('should reset to 1 page when searching', async ({ page }) => {
  await page.goto('/page/2');

  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });
  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });

  await expect(pagination).toContainText('Page 2 / 2');
  await searchBox.fill('Morty');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL('/page/1?search=Morty');
  await expect(pagination).toContainText('Page 1 / 1');
  await expect(page.getByRole('link', { name: 'View details for Morty Smith' })).toBeVisible();
});

test('keydown enter should search', async ({ page }) => {
  await page.goto('/page/1');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });

  await searchBox.fill('Morty');
  await searchBox.press('Enter');

  await expect(page).toHaveURL(/\/page\/1\?search=Morty$/);
  await expect(searchBox).toHaveValue('Morty');
  await expect(page.getByRole('link', { name: 'View details for Morty Smith' })).toBeVisible();
});

test('empty search should be omitted from the URL', async ({ page }) => {
  await page.goto('/page/1?search=Morty');

  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });
  await searchBox.fill('');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL('/page/1');
  await expect(searchBox).toHaveValue('');
  await expect(page.getByRole('link', { name: 'View details for Morty Smith' })).toBeVisible();
});
