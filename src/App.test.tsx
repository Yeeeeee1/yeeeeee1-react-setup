import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppRouter } from './App';
import {
  fetchCharacterById,
  fetchCharacterPage,
  type Character,
  type CharacterPage,
} from './services/characterService';

vi.mock('./services/characterService', () => ({
  fetchCharacterById: vi.fn(),
  fetchCharacterPage: vi.fn(),
}));

const rick: Character = {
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
};

const characterPage: CharacterPage = {
  info: {
    count: 826,
    pages: 42,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [rick],
};

function renderApp(initialEntry = '/page/1') {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [initialEntry] }));
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  window.scrollTo = vi.fn();
  vi.mocked(fetchCharacterById).mockResolvedValue(rick);
  vi.mocked(fetchCharacterPage).mockResolvedValue(characterPage);
});

describe('About route', () => {
  it('renders the About page from its navigation link', async () => {
    const user = userEvent.setup();
    renderApp('/page/1');

    await user.click(await screen.findByRole('link', { name: 'About' }));

    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText('Created by Yeeeeee1.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GitHub profile' })).toHaveAttribute(
      'href',
      'https://github.com/Yeeeeee1',
    );
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });
});

describe('Not found route', () => {
  it('shows a 404 page and links back to the character catalog', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/unknown-route');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to the character catalog' }));

    expect(await screen.findByText('Page 1 of 42 · 826 characters')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/page/1');
  });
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

describe('Character detail route', () => {
  it('opens the detail card beside the list', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/page/2?search=rick');

    await user.click(await screen.findByRole('link', { name: 'View details for Rick Sanchez' }));

    expect(await screen.findByText('Citadel of Ricks')).toBeInTheDocument();
    expect(fetchCharacterById).toHaveBeenCalledWith({
      id: 1,
      signal: expect.any(AbortSignal),
    });
    expect(router.state.location.pathname).toBe('/page/2/character/1');
    expect(router.state.location.search).toEqual({ search: 'rick' });
  });

  it('closes the detail card and returns to the list URL', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/page/2/character/1?search=rick');

    await screen.findByText('Citadel of Ricks');
    await user.click(screen.getByRole('button', { name: 'Close character details' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/page/2');
    });
    expect(router.state.location.search).toEqual({ search: 'rick' });
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
  });
});

describe('Character detail URL', () => {
  it('loads the selected character when opening its URL directly', async () => {
    const { router } = renderApp('/page/2/character/1?search=rick');

    expect(await screen.findByText('Citadel of Ricks')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 42 · 826 characters')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/page/2/character/1');
    expect(fetchCharacterById).toHaveBeenCalledWith({
      id: 1,
      signal: expect.any(AbortSignal),
    });
  });
});

describe('Character detail request state', () => {
  it('shows a loading indicator while the detail request is pending', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchCharacterById).mockImplementation(() => new Promise<Character>(() => {}));
    renderApp();

    await user.click(await screen.findByRole('link', { name: 'View details for Rick Sanchez' }));

    expect(await screen.findByText('Loading character details...')).toBeInTheDocument();
  });

  it('shows an error when the detail request fails', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchCharacterById).mockRejectedValueOnce(new Error('Service unavailable'));
    renderApp();

    await user.click(await screen.findByRole('link', { name: 'View details for Rick Sanchez' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load character: Service unavailable',
    );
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
