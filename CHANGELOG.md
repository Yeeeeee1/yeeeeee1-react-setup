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
- **TODO:** URL schema selected; no further router choice is pending.

## 2026-12-18 — Router choice revision

- **Did:** changed the router choice from React Router to TanStack Router before implementation; the previous React Router data-mode decision no longer applies.
- **Options considered:** React Router or TanStack Router. Criteria: APIs for nested layouts, params and search params; data-loading model; learning cost; and fit with later state/query choices. Reading: `docs/TASK.md` → TanStack Router official documentation.
- **Decision & justification:** TanStack Router — «больше преимуществ, хочу попробовать эту технологию».
- **Concepts explained:** router-specific loading and route configuration choices need to be evaluated against the selected router's API.
- **TODO:** URL schema selected; no further router choice is pending.

## 2026-12-18 — Character catalog URL schema

- **Did:** selected path params for page and character ID, with search in a query parameter; implementation is pending.
- **Options considered:** put pagination/search/detail state in query params, or put page/detail in the path and search in the query. Criteria: shareable URLs, Back/Forward, no-selection state, and resetting page on search changes. Reading: `docs/TASK.md` → TanStack Router docs for route params and search params.
- **Decision & justification:** `/page/2/character/1?search=rick` — «красивее».
- **Concepts explained:** path params identify a route resource, while query params represent additional filter state.
- **TODO:** detail route and view are implemented; verify the user-facing preview.

## 2026-12-18 — Character list loading and card summary

- **Did:** added a typed, validated paginated character API service with optional search and abort support; configured the `/page/$page` TanStack route loader, root redirect, list pagination, loading/error states, and character summary cards.
- **Options considered:** fetch route data in a loader or from a component/hook; show every API field in list cards or keep cards concise and show full data in detail. Criteria: request alignment with URL, loading/error handling, testability, and list readability. Reading: `docs/TASK.md` → Features 3–5; TanStack Router data-loading docs; Rick and Morty API Character docs.
- **Decision & justification:** use a route loader — «правильнее если loader будет в router»; summary cards with remaining fields in detail — «красивее».
- **Concepts explained:** the character-list endpoint returns pagination metadata and a `results` array; the route loader reads page/search route state, and abort signals cancel stale navigation requests.
- **TODO:** detail route and view are implemented; verify the user-facing preview.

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
- **TODO:** detail route and view are implemented; verify the user-facing preview.

## 2026-12-18 — Detail data loading choice

- **Did:** added an ID-based character API request and a detail card that fetches its character, shows loading/error states, and displays the profile fields. Nested route links open the card beside the paginated list; its close control returns to the same page and search URL.
- **Options considered:** load detail data in the nested route loader and pass a `Character` to a presentational card, or let the detail component fetch by ID and own loading/error state. Criteria: which layer owns the request, loading/error handling, and component testability. Reading: `docs/TASK.md` → Feature 4; TanStack Router docs for nested routes and loaders.
- **Decision & justification:** component-owned loading — «для второстепенных компонентов лучше держать loader в самих компонентах».
- **Concepts explained:** the character ID in the URL supports opening/reloading the selected detail directly; component-owned fetching keeps the request and its loading/error state in the detail component, while the parent route renders it through `Outlet`.
- **TODO:** verify the user-facing preview; About page and E2E work remain.

## 2026-12-19 — About page content

- **Did:** added the `/about` route with a shared-layout navigation link, author display name, GitHub profile, and RS School React course link.
- **Options considered:** show only an author name and short project description, or add selected public profile links. Criteria: accuracy, privacy, and what information to present. Reading: `docs/TASK.md` → Feature 6; TanStack Router official docs → `Link`.
- **Decision & justification:** minimal content with display name `Yeeeeee1` and the supplied GitHub profile; justification declined — «неважно просто любая информация». Justification still owed.
- **Concepts explained:** a route-linked About page can be registered alongside the catalog routes and linked from the shared layout.
- **TODO:** E2E work remains.

## 2026-12-19 — Extract About page component

- **Did:** moved the About page UI from `App.tsx` into the separate `AboutPage` component without changing its route or content.
- **Options considered:** place the route-specific component in `src/components/` alongside existing UI components, or add a `src/pages/` directory. Criteria: consistency with the existing project structure and whether route pages need a separate grouping. Reading: `src/components/CharacterDetailCard.tsx`; `docs/TASK.md` → Feature 6.
- **Decision & justification:** `src/components/AboutPage.tsx` — «компонентность».
- **Concepts explained:** extracting a component into its own module keeps the route definition separate from its page markup.
- **TODO:** E2E work remains.

## 2026-12-19 — Extract 404 page component

- **Did:** extracted the root not-found UI into `src/components/NotFoundPage.tsx`; unknown routes still show the same message and catalog link.
- **Options considered:** place the route-specific component in `src/components/` alongside `AboutPage` and other UI components, or add a `src/pages/` directory. Criteria: consistency with the existing structure and whether route pages need a separate grouping. Reading: `src/components/AboutPage.tsx`; `docs/TASK.md` → Feature 7.
- **Decision & justification:** `src/components/NotFoundPage.tsx` — «компонентность».
- **Concepts explained:** TanStack root `notFoundComponent` renders for unknown paths, while the component owns the 404 page markup.
- **TODO:** E2E work remains.

## 2026-12-19 — Deployment platform

- **Did:** configured router base-path handling for the repository's existing module Pages workflow; its build command supplies the module-specific Vite base path.
- **Options considered:** GitHub Pages with Actions, or Netlify/Vercel with platform rewrites. Criteria: public URL, deployment updates, and direct nested-route/reload support. Reading: `docs/TASK.md` → Technical Requirement 5; Vite static deployment docs; GitHub Pages docs.
- **Decision & justification:** GitHub Pages — «легче задеплоить для проверки».
- **Concepts explained:** project Pages sites need a Vite base path; client-side nested routes need an `index.html` fallback.
- **TODO:** verify the GitHub Pages Actions deployment and add the resulting live URL to the PR description.

## 2026-12-19 — Deployment branch

- **Did:** initially selected `routing_yeeeeee1` as the trigger for a standalone deployment workflow; this was superseded after finding the shared course-module publisher.
- **Options considered:** deploy on pushes to `routing_yeeeeee1`, to `routing` after PR merge, or to both. Criteria: which branch is authoritative for the live app and when changes should be published. Reading: `docs/TASK.md` → Technical Requirements for branch and PR workflow.
- **Decision & justification:** deploy only from `routing_yeeeeee1` — «нам нужен только routing_yeeeeee1».
- **Concepts explained:** GitHub Actions branch filters determine which pushes trigger a deployment.
- **TODO:** verify the GitHub Pages Actions deployment and add the resulting live URL to the PR description.

## 2026-12-19 — Shared Pages deployment

- **Did:** selected the repository's existing course-module Pages aggregator as the sole publisher and removed the branch-specific workflow that would replace the shared site.
- **Options considered:** keep one shared Pages site with modules in separate path prefixes, or deploy Routing to a separate Pages site/repository or host. Criteria: shared URL and module paths versus independent deployments. Reading: `main/.github/workflows/pages.yml`; `.github/workflows/deploy.yml`.
- **Decision & justification:** use the shared aggregator — «практичнее».
- **Concepts explained:** the aggregator stores each module build under its own directory and serializes publication, while a second workflow deploying a standalone artifact can replace the whole shared site.
- **TODO:** verify the aggregator's Routing deployment and update the PR description.
