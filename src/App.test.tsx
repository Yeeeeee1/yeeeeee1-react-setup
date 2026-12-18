import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppRouter } from './App';
import { fetchCharacterPage, type CharacterPage } from './services/characterService';

vi.mock('./services/characterService', () => ({
  fetchCharacterPage: vi.fn(),
}));

const characterPage: CharacterPage = {
  info: {
    count: 826,
    pages: 42,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'rick.png',
      episode: [],
      url: '',
      created: '',
    },
  ],
};

function renderApp(initialEntry = '/page/1') {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [initialEntry] }));
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  window.scrollTo = vi.fn();
  vi.mocked(fetchCharacterPage).mockResolvedValue(characterPage);
});

describe('Character catalog route', () => {
  it('redirects the app root to the first paginated page', async () => {
    renderApp('/');

    expect(await screen.findByText('Page 1 of 42 · 826 characters')).toBeInTheDocument();
    expect(fetchCharacterPage).toHaveBeenCalledWith({
      page: 1,
      search: '',
      signal: expect.any(AbortSignal),
    });
  });

  it('loads characters from the current page URL and displays summary cards', async () => {
    renderApp('/page/2?search=rick');

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 42 · 826 characters')).toBeInTheDocument();
    expect(fetchCharacterPage).toHaveBeenCalledWith({
      page: 2,
      search: 'rick',
      signal: expect.any(AbortSignal),
    });
  });

  it('updates the route and reloads data when moving to the next page', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(await screen.findByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Page 2 / 42')).toBeInTheDocument();
    expect(fetchCharacterPage).toHaveBeenLastCalledWith({
      page: 2,
      search: '',
      signal: expect.any(AbortSignal),
    });
  });
});

describe('Character search route', () => {
  it('submits a search, resets pagination, and stores the query in the URL', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/page/2');
    const searchInput = await screen.findByRole('searchbox', {
      name: 'Search characters by name',
    });

    await user.type(searchInput, 'Morty');
    await user.keyboard('{Enter}');

    expect(await screen.findByText('Page 1 of 42 · 826 characters')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/page/1');
    expect(router.state.location.search).toEqual({ search: 'Morty' });
    expect(fetchCharacterPage).toHaveBeenLastCalledWith({
      page: 1,
      search: 'Morty',
      signal: expect.any(AbortSignal),
    });
  });

  it('updates the search input when navigating back to a previous query', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/page/1?search=Rick');
    const searchInput = await screen.findByRole('searchbox', {
      name: 'Search characters by name',
    });

    await user.clear(searchInput);
    await user.type(searchInput, 'Morty');
    await user.keyboard('{Enter}');
    await screen.findByDisplayValue('Morty');

    router.history.back();

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ search: 'Rick' });
    });
    expect(screen.getByRole('searchbox', { name: 'Search characters by name' })).toHaveValue(
      'Rick',
    );
  });
});
