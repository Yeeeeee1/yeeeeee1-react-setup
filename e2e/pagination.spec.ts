import test, { expect } from '@playwright/test';
import type { Character } from '../src/services/characterService';

test.beforeEach(async ({ page }) => {
  await page.route(/\/api\/character\?/, async (route) => {
    const url = new URL(route.request().url());
    const pageNumber = Number(url.searchParams.get('page') ?? '1');
    const character: Character = {
      id: pageNumber,
      name: `Character ${pageNumber}`,
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Unknown',
      origin: { name: 'Unknown', url: '' },
      location: { name: 'Unknown', url: '' },
      image: '',
      episode: [],
      url: `https://rickandmortyapi.com/api/character/${pageNumber}`,
      created: '2017-11-04T18:48:46.250Z',
    };

    await route.fulfill({
      json: {
        info: {
          count: 21,
          pages: 2,
          next:
            pageNumber < 2
              ? `https://rickandmortyapi.com/api/character?page=${pageNumber + 1}`
              : null,
          prev:
            pageNumber > 1
              ? `https://rickandmortyapi.com/api/character?page=${pageNumber - 1}`
              : null,
        },
        results: [character],
      },
    });
  });
});

test('pagination next working', async ({ page }) => {
  await page.goto('/page/1');
  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });

  await expect(pagination).toContainText('Page 1 /');
  await expect(pagination.getByRole('button', { name: 'Previous' })).toBeDisabled();

  await pagination.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL('/page/2?search=');
  await expect(pagination).toContainText('Page 2 /');
});

test('pagination previous working', async ({ page }) => {
  await page.goto('/page/2');
  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });

  await expect(pagination).toContainText('Page 2 /');
  await expect(pagination.getByRole('button', { name: 'Previous' })).toBeEnabled();
  await pagination.getByRole('button', { name: 'Previous' }).click();
  await expect(page).toHaveURL('/page/1?search=');

  await expect(pagination.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await pagination.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\/page\/2\?search=/);
  await expect(pagination).toContainText('Page 2 /');
});

test('reload stayed in page 2', async ({ page }) => {
  await page.goto('/page/2');

  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });
  await expect(pagination).toContainText('Page 2 /');

  await page.reload();

  await expect(page).toHaveURL(/\/page\/2(?:\?search=)?$/);
  await expect(pagination).toContainText('Page 2 /');
  await expect(page.getByRole('link', { name: 'View details for Character 2' })).toBeVisible();
});

test('check url path after navigating', async ({ page }) => {
  await page.goto('/page/1');

  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });
  await pagination.getByRole('button', { name: 'Next' }).click();
  await expect(pagination).toContainText('Page 2 /');

  await page.goBack();
  await expect(page).toHaveURL(/\/page\/1(?:\?search=)?$/);
  await expect(pagination).toContainText('Page 1 /');

  await page.goForward();
  await expect(page).toHaveURL(/\/page\/2(?:\?search=)?$/);
  await expect(pagination).toContainText('Page 2 /');
});

test('next is disabled on the last page', async ({ page }) => {
  await page.goto('/page/2');

  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });

  await expect(pagination).toContainText('Page 2 / 2');
  await expect(pagination.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('search should be preserved when navigating pages', async ({ page }) => {
  await page.goto('/page/1?search=Character');

  const pagination = page.getByRole('navigation', {
    name: 'Character pagination',
  });
  const searchBox = page.getByRole('searchbox', {
    name: 'Search characters by name',
  });

  await expect(searchBox).toHaveValue('Character');
  await pagination.getByRole('button', { name: 'Next' }).click();

  await expect(page).toHaveURL('/page/2?search=Character');
  await expect(searchBox).toHaveValue('Character');
  await expect(pagination).toContainText('Page 2 / 2');
  await expect(page.getByRole('link', { name: 'View details for Character 2' })).toBeVisible();
});
