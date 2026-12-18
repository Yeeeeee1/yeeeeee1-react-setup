# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router choice

- **Did:** selected React Router for the Character Catalog; no implementation yet.
- **Options considered:** React Router or TanStack Router. Criteria: APIs for nested layouts, params and search params; data-loading model; learning cost; and fit with later state/query choices. Reading: `docs/router.md` → Getting Started / API Reference.
- **Decision & justification:** React Router — «классический вариант».
- **Concepts explained:** a router maps URLs to rendered views and provides navigation primitives.
- **TODO:** choose React Router data mode or declarative mode before implementing routes or route-driven fetching.

## 2026-12-18 — React Router data mode

- **Did:** selected React Router data mode; implementation is pending.
- **Options considered:** data mode with loaders/actions or declarative mode with component-driven fetching. Criteria: app size, where loading/errors are handled, and request testability. Reading: `docs/router.md` → Getting Started and API Reference (`RouterProvider` / `Route`).
- **Decision & justification:** data mode — «проще представлять пути в виде объекта».
- **Concepts explained:** route loaders fetch route data before rendering the route; route-level error handling can keep request state close to route configuration.
- **TODO:** choose the URL schema for pagination, search, and selected-character detail before implementing those routes.

## 2026-12-18 — Router choice revision

- **Did:** changed the router choice from React Router to TanStack Router before implementation; the previous React Router data-mode decision no longer applies.
- **Options considered:** React Router or TanStack Router. Criteria: APIs for nested layouts, params and search params; data-loading model; learning cost; and fit with later state/query choices. Reading: `docs/TASK.md` → TanStack Router official documentation.
- **Decision & justification:** TanStack Router — «больше преимуществ, хочу попробовать эту технологию».
- **Concepts explained:** router-specific loading and route configuration choices need to be evaluated against the selected router's API.
- **TODO:** choose the URL schema for pagination, search, and selected-character detail before implementing those routes.

## 2026-12-18 — Character catalog URL schema

- **Did:** selected path params for page and character ID, with search in a query parameter; implementation is pending.
- **Options considered:** put pagination/search/detail state in query params, or put page/detail in the path and search in the query. Criteria: shareable URLs, Back/Forward, no-selection state, and resetting page on search changes. Reading: `docs/TASK.md` → TanStack Router docs for route params and search params.
- **Decision & justification:** `/page/2/character/1?search=rick` — «красивее».
- **Concepts explained:** path params identify a route resource, while query params represent additional filter state.
- **TODO:** sketch and implement the typed character API service and card/list UI in small steps.

## 2026-12-18 — Character list loading and card summary

- **Did:** added a typed, validated paginated character API service with optional search and abort support; configured the `/page/$page` TanStack route loader, root redirect, list pagination, loading/error states, and character summary cards.
- **Options considered:** fetch route data in a loader or from a component/hook; show every API field in list cards or keep cards concise and show full data in detail. Criteria: request alignment with URL, loading/error handling, testability, and list readability. Reading: `docs/TASK.md` → Features 3–5; TanStack Router data-loading docs; Rick and Morty API Character docs.
- **Decision & justification:** use a route loader — «правильнее если loader будет в router»; summary cards with remaining fields in detail — «красивее».
- **Concepts explained:** the character-list endpoint returns pagination metadata and a `results` array; the route loader reads page/search route state, and abort signals cancel stale navigation requests.
- **TODO:** add the detail route/view and verify the user-facing preview.

## 2026-12-18 — E2E scope not reached

- **Did:** did not choose E2E journeys or spec organization during the API/list slice.
- **Options considered:** cover pagination, master-detail, search, and 404 journeys; organize specs with page-object helpers or inline selectors. Criteria: user-visible coverage and maintainability. Reading: `docs/README.md` → Playwright.
- **Decision & justification:** Unresolved (not student's call) — E2E planning was outside this first implementation slice.
- **Concepts explained:** none.
- **TODO:** revisit before implementing the Playwright specs.

## 2026-12-18 — Search submission behavior

- **Did:** added and tested the controlled search form; submitting by button or Enter navigates to page 1 with the trimmed query in the URL.
- **Options considered:** submit a controlled form or update the URL and request with a debounce while typing. Criteria: request timing, API call frequency, URL synchronization, and Back/Forward behavior. Reading: `docs/TASK.md` → Features 3 and 5; TanStack Router Search Params docs.
- **Decision & justification:** submit by button or Enter — «классический понятный вариант».
- **Concepts explained:** route navigation keeps the query in the URL and resets pagination in the same navigation; remounting the input when the URL query changes keeps the draft synchronized with Back/Forward navigation.
- **TODO:** add the detail route/view and verify the user-facing preview.
