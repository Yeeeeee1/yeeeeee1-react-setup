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

## 2026-12-21 — 404 E2E coverage

- **Did:** reviewed the existing direct-unknown-route and return-to-catalog scenario; no test code changed.
- **Options considered:** keep the single scenario with more precise assertions, or add coverage for reloading a nested unknown URL. Criteria: distinct user-visible behavior, requirement coverage, and avoiding redundant cases. Reading: `docs/TASK.md` → Features 7 and 9; `docs/README.md` → Playwright.
- **Decision & justification:** add a nested unknown URL reload check — «максимально тестов».
- **Concepts explained:** direct navigation and reloading an unknown nested URL exercise whether the app's 404 handling still works after a full page request.
- **TODO:** student added the direct-route, nested-route, and reload cases; `pnpm exec playwright test e2e/404page.spec.ts` passed all four. Consider whether to keep the duplicated cases or focus on distinct behaviors; broader E2E journey coverage and spec organization remain open.

## 2026-12-21 — Pagination E2E coverage

- **Did:** selected pagination behaviors and started implementing the Next/Previous scenarios in `e2e/pagination.spec.ts`.
- **Options considered:** Next/Previous with URL and visible-page checks; reload and Back/Forward; disabled boundary buttons; preserving search during pagination. Criteria: required user-visible behavior, distinct coverage, and interaction with the separate search spec. Reading: `docs/TASK.md` → Features 3 and 9; `docs/README.md` → Playwright.
- **Decision & justification:** cover all four behaviors and use the live API — «я выбрал все нужные тесты, а через API будет практичнее».
- **Concepts explained:** pagination is represented by the `/page/:page` path, while search is a query parameter; live API responses can vary with external service availability.
- **TODO:** the Next/Previous tests now pass with the route-intercepted fixture. Reload/history, boundary, and search-preservation cases remain open; the visible page-1 indicator after clicking Previous is not asserted explicitly.

## 2026-12-21 — Pagination data strategy revision

- **Did:** changed the pagination-test data strategy from live API requests to Playwright route interception; `beforeEach` now returns a typed fixture for requested pages.
- **Options considered:** keep real API requests or intercept the list endpoint and return controlled data. Criteria: real-service integration versus repeatability of pagination behavior. Reading: `docs/README.md` → Playwright.
- **Decision & justification:** use `page.route` — «Playwright рекомендует».
- **Concepts explained:** a route handler must be registered before navigation, match the request including its query string, and return data accepted by the application's runtime validation.
- **TODO:** the targeted pagination run passed (2 tests); finish the remaining planned pagination coverage.

## 2026-12-21 — Defer remaining pagination coverage

- **Did:** paused pagination work after the initial Next/Previous checks to move to detail-view E2E planning.
- **Options considered:** continue remaining pagination cases now, or defer them while working on detail-view coverage.
- **Decision & justification:** Deferred by student — «потом доделаю»; revisit after showDetails.
- **Concepts explained:** none.
- **TODO:** complete pagination reload/history, boundary, and search-preservation checks later.

## 2026-12-21 — Detail opening E2E scope

- **Did:** selected and implemented the initial detail-view journey with list and detail route fixtures in `e2e/showDetails.spec.ts`.
- **Options considered:** open a detail from a card and verify URL/content; close while preserving list state; direct-link/reload; loading state; error state. Criteria: Feature 4 coverage, URL-driven behavior, and distinct user-visible outcomes. Reading: `docs/TASK.md` → Features 4 and 9; `docs/README.md` → Playwright.
- **Decision & justification:** start with opening a card and matching the detail to its URL — «пока базово потом добавлю больше».
- **Concepts explained:** the character link includes route params, and the nested detail renders alongside the list.
- **TODO:** the open-detail scenario passes in the full E2E run; close, direct-link/reload, loading, and error cases remain open.

## 2026-12-21 — Detail E2E data source

- **Did:** selected Playwright route interception for the detail request; no spec code changed.
- **Options considered:** call the live detail endpoint or intercept it with a controlled response. Criteria: real-service integration versus repeatability. Reading: `docs/README.md` → Playwright.
- **Decision & justification:** intercept the detail request with `page.route` — «рекомендация Playwright».
- **Concepts explained:** route interception can make the detail response deterministic, but does not validate the live API.
- **TODO:** the detail route fixture is implemented; the full E2E run passes. No live detail API integration is covered.

## 2026-12-21 — Detail list E2E data source

- **Did:** selected Playwright route interception for the character-list request as well as the detail request; no spec code changed.
- **Options considered:** keep the list request live or intercept both list and detail requests. Criteria: real list-service integration versus repeatability of the full card-to-detail flow. Reading: `docs/README.md` → Playwright.
- **Decision & justification:** intercept the list request too — «рекомендация Playwright».
- **Concepts explained:** both endpoints must return schema-valid responses for a deterministic card-opening journey.
- **TODO:** the list and detail fixtures now match, and the full E2E run passes; decide whether fixture helpers should be shared with pagination.

## 2026-12-21 — Search E2E scope

- **Did:** selected search E2E behaviors and added an initial route fixture and search test in `e2e/search.spec.ts`.
- **Options considered:** search updates URL/input/results; new search resets pagination; query survives reload; clearing search restores the unfiltered list. Criteria: URL synchronization, Feature 3 page-reset behavior, and distinct user-visible coverage. Reading: `docs/TASK.md` → Features 3, 5, and 9; `docs/README.md` → Playwright.
- **Decision & justification:** cover URL/input/results and reload persistence, using `page.route` fixtures — «рекомендация playwright».
- **Concepts explained:** search submission navigates to page 1 with the query in the URL; `page.route` can provide deterministic responses.
- **TODO:** button-search, Enter, reload-persistence, and page-reset scenarios pass in the latest full E2E run; clearing search, whitespace normalization, and no-results cases remain unselected.

## 2026-12-21 — Search page-reset coverage

- **Did:** assigned the page-reset-on-search behavior to `search.spec.ts`; student added the scenario.
- **Options considered:** cover it in the search spec, cover it later in pagination, or defer. Criteria: alignment with the user action and avoiding duplicate assertions. Reading: `docs/TASK.md` → Features 3 and 5.
- **Decision & justification:** include the page-reset behavior in `search.spec.ts` — «пусть будет тест».
- **Concepts explained:** submitting a new search navigates to page 1 while updating the query parameter.
- **TODO:** page-reset scenario passes; no additional work selected.

## 2026-12-21 — Empty search URL representation

- **Did:** reviewed why the URL includes `?search=` when no search query is entered; no code changed.
- **Options considered:** always serialize an empty `search` parameter, or omit it when empty. Criteria: URL clarity, consistent state representation, and browser history behavior. Reading: `docs/router.md` → URL values / `useSearchParams`.
- **Decision & justification:** Deferred by student — «пусть осанется если это не противоречит тз»; revisit if URL consistency or test assertions require a canonical form.
- **Concepts explained:** the current route validation treats an absent `search` parameter as an empty string; the task requires the page in the URL but does not prescribe whether an empty search parameter must be present.
- **TODO:** no change until the decision is revisited.

## 2026-12-21 — Resume pagination E2E coverage

- **Did:** selected the remaining pagination cases to add after the earlier pause; no test code changed.
- **Options considered:** add reload, browser history, last-page boundary, and search-preservation checks, or keep only the current Next/Previous checks. Criteria: distinct URL/UI behaviors and requirement coverage. Reading: `docs/TASK.md` → Features 3 and 9.
- **Decision & justification:** add all four remaining cases — «максимальное покрытие тестами».
- **Concepts explained:** search preservation requires the fixture to account for the API's `name` query parameter, not only the app URL's `search` parameter.
- **TODO:** all four cases pass in the full E2E run. The pagination fixture still does not filter results by the API `name` query, so search-preservation coverage currently verifies URL and visible state, not server-side filtering.

## 2026-12-21 — Expand detail E2E coverage

- **Did:** selected more detail-view scenarios; no test code changed.
- **Options considered:** close and return to the original page/search URL; direct detail URL after reload; loading indicator during a delayed response; error state after a failed request. Criteria: Feature 4 coverage, URL behavior, distinct outcomes, and fixture complexity. Reading: `docs/TASK.md` → Features 4 and 9; `docs/README.md` → Playwright.
- **Decision & justification:** add close/return, deep-link reload, and delayed-loading scenarios — «максимальное покрытие тестами».
- **Concepts explained:** a delayed intercepted response can make the loading state observable; close-state coverage needs a fixture with non-default page/search state to verify preservation.
- **TODO:** close/return, deep-link reload, and delayed-loading scenarios pass in the full E2E run; error-state coverage remains unselected.

## 2026-12-21 — Expand search E2E coverage

- **Did:** selected and added reload-persistence, page-reset, and Enter scenarios.
- **Options considered:** reload persistence, page reset from page 2, Enter submission, clearing search, whitespace normalization, and no-results response. Criteria: Feature 3/5 behavior and distinct coverage.
- **Decision & justification:** add reload persistence, page reset, and Enter submission — «максимальное покрытие тестами».
- **Concepts explained:** Enter submits the search form; reload should reconstruct the field and results from the URL query.
- **TODO:** all four search scenarios pass in the latest full E2E run; clearing, whitespace normalization, and no-results cases remain unselected.

## 2026-12-21 — Omit empty search from the URL

- **Did:** made catalog links and navigation omit the `search` query parameter when its value is empty; added an E2E check for clearing the search.
- **Options considered:** always serialize `search`, including as an empty value, or omit it when empty. Criteria: URL clarity, canonical representation, and browser history behavior. Reading: `docs/router.md` → URL values / `useSearchParams`.
- **Decision & justification:** omit the empty parameter — «красивее».
- **Concepts explained:** the route can still interpret an absent `search` parameter as an empty string while keeping the URL free of `?search=`.
- **TODO:** none for this change; all 20 E2E tests, 18 unit tests, formatting, and build pass. Lint passes with existing regex and Promise-executor warnings.
