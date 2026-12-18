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
import { CharacterCard } from './components/CharacterCard';
import { CharacterSearch } from './components/CharacterSearch';
import { fetchCharacterPage } from './services/characterService';

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="catalog-header">
        <p>Rick and Morty</p>
        <h1>Character Catalog</h1>
      </header>
      <Outlet />
    </div>
  );
}

function CharacterListPage() {
  const { page: pageParam } = characterListRoute.useParams();
  const { search } = characterListRoute.useSearch();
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
      search: { search },
    });
  }

  function applySearch(query: string) {
    void navigate({
      to: '/page/$page',
      params: { page: '1' },
      search: { search: query },
    });
  }

  return (
    <main>
      <CharacterSearch key={search} searchValue={search} onSearch={applySearch} />
      <p className="catalog-summary">
        Page {page} of {characters.info.pages} · {characters.info.count} characters
      </p>
      <ul className="character-grid" aria-label="Characters">
        {characters.results.map((character) => (
          <li key={character.id}>
            <CharacterCard character={character} />
          </li>
        ))}
      </ul>
      <CharacterPagination
        page={page}
        totalPages={characters.info.pages}
        onNavigate={navigateToPage}
      />
    </main>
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

function NotFound() {
  return (
    <main>
      <h2>Page not found</h2>
      <Link to="/page/$page" params={{ page: '1' }} search={{ search: '' }}>
        Back to the character catalog
      </Link>
    </main>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ href: '/page/1' });
  },
});

const characterListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/page/$page',
  validateSearch: (search: Record<string, unknown>) => ({
    search: typeof search.search === 'string' ? search.search.trim() : '',
  }),
  loaderDeps: ({ search }) => ({ search: search.search }),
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

const routeTree = rootRoute.addChildren([indexRoute, characterListRoute]);

export function createAppRouter(history: RouterHistory = createBrowserHistory()) {
  return createRouter({ routeTree, history });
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
