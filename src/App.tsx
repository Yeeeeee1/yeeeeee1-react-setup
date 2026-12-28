import {
  Link,
  Outlet,
  RouterProvider,
  createBrowserHistory,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
  type RouterHistory,
} from '@tanstack/react-router';
import { AboutPage } from './components/AboutPage';
import { CharacterCard } from './components/CharacterCard';
import { CharacterDetailCard } from './components/CharacterDetailCard';
import { CharacterSearch } from './components/CharacterSearch';
import { NotFoundPage } from './components/NotFoundPage';
import { fetchCharacterPage, type Character } from './services/characterService';

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="catalog-header">
        <p>Rick and Morty</p>
        <h1>Character Catalog</h1>
        <nav className="site-navigation" aria-label="Main navigation">
          <Link to="/page/$page" params={{ page: '1' }} search={{ search: undefined }}>
            Characters
          </Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}

function CharacterListPage() {
  const { page: pageParam } = characterListRoute.useParams();
  const { search: searchParam } = characterListRoute.useSearch();
  const search = searchParam ?? '';
  const characters = characterListRoute.useLoaderData();
  const navigate = useNavigate();
  const page = Number(pageParam);

  if (!characters) {
    throw new Error('Character page loader returned no data');
  }

  function navigateToPage(nextPage: number) {
    void navigate({
      to: '/page/$page',
      params: { page: String(nextPage) },
      search: { search: search || undefined },
    });
  }

  function applySearch(query: string) {
    void navigate({
      to: '/page/$page',
      params: { page: '1' },
      search: { search: query || undefined },
    });
  }

  return (
    <main>
      <CharacterSearch key={search} searchValue={search} onSearch={applySearch} />
      <p className="catalog-summary">
        Page {page} of {characters.info.pages} · {characters.info.count} characters
      </p>
      <CharacterResults characters={characters.results} page={pageParam} search={search} />
      <CharacterPagination
        page={page}
        totalPages={characters.info.pages}
        onNavigate={navigateToPage}
      />
    </main>
  );
}

function CharacterResults({
  characters,
  page,
  search,
}: {
  characters: Character[];
  page: string;
  search: string;
}) {
  return (
    <div className="catalog-layout">
      <ul className="character-grid" aria-label="Characters" data-testid="character-cards">
        {characters.map((character) => (
          <li key={character.id}>
            <Link
              className="character-card-link"
              to="/page/$page/character/$characterId"
              params={{ page, characterId: String(character.id) }}
              search={{ search: search || undefined }}
              aria-label={`View details for ${character.name}`}
            >
              <CharacterCard character={character} />
            </Link>
          </li>
        ))}
      </ul>
      <Outlet />
    </div>
  );
}

function CharacterPagination({
  page,
  totalPages,
  onNavigate,
}: {
  page: number;
  totalPages: number;
  onNavigate: (page: number) => void;
}) {
  return (
    <nav className="pagination" aria-label="Character pagination">
      <button type="button" disabled={page <= 1} onClick={() => onNavigate(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} / {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => onNavigate(page + 1)}>
        Next
      </button>
    </nav>
  );
}

function CharacterListPending() {
  return <output>Loading characters...</output>;
}

function CharacterListError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : 'Unexpected error';
  return <p role="alert">Could not load characters: {message}</p>;
}

function CharacterDetailRoute() {
  const { characterId } = characterDetailRoute.useParams();
  const { page } = characterListRoute.useParams();
  const { search: searchParam } = characterListRoute.useSearch();
  const search = searchParam ?? '';
  const navigate = useNavigate();

  function closeDetail() {
    void navigate({
      to: '/page/$page',
      params: { page },
      search: { search: search || undefined },
    });
  }

  return (
    <CharacterDetailCard
      key={characterId}
      characterId={Number(characterId)}
      onClose={closeDetail}
    />
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ href: '/page/1' });
  },
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
});

const characterListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/page/$page',
  validateSearch: (search: Record<string, unknown>) => ({
    search:
      typeof search.search === 'string' && search.search.trim() ? search.search.trim() : undefined,
  }),
  loaderDeps: ({ search }) => ({ search: search.search ?? '' }),
  loader: ({ params, deps, abortController }) => {
    const page = Number(params.page);
    if (!Number.isInteger(page) || page < 1) {
      throw new Error('Page must be a positive integer');
    }

    return fetchCharacterPage({
      page,
      search: deps.search,
      signal: abortController.signal,
    });
  },
  pendingComponent: CharacterListPending,
  errorComponent: CharacterListError,
  component: CharacterListPage,
});

const characterDetailRoute = createRoute({
  getParentRoute: () => characterListRoute,
  path: 'character/$characterId',
  component: CharacterDetailRoute,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  characterListRoute.addChildren([characterDetailRoute]),
]);

export function createAppRouter(history: RouterHistory = createBrowserHistory()) {
  return createRouter({
    routeTree,
    history,
    basepath: import.meta.env.BASE_URL,
  });
}

const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export function App() {
  return <RouterProvider router={router} />;
}
