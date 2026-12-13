# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Search field, units, and a results component

- **Did:** sketched the first screen; no feature code yet.
- **Options considered:** where the city string and the units live, and whether the weather result stays in `App` or moves to its own component. Criteria: the search string and the unit are independent values the user edits before any fetch; the result is a different piece of UI. Reading: `docs/hooks.md` → Basic Hooks (`useState`), via `/explain`.
- **Decision & justification:** the city query goes in its own `useState`, `metric` / `imperial` goes in a separate `useState`, and the results area is a separate component — because the query and the units are different values, and the result is its own piece of the screen.
- **Concepts explained:** `useState` returns the current value and a setter; assigning to the local variable does not update React state or the screen.
- **Skills used:** /explain
- **TODO:** student writes the two states and the controlled controls; pick the starting unit (`metric` or `imperial`); name the results component. Saved-locations state tool is still open.

## 2026-12-09 — Saved-locations state tool

- **Did:** reviewed the starter files and presented the decision for managing the saved-locations collection.
- **Options considered:** `useState` for the collection and item updates, or `useReducer` for centralized pure transitions of add/remove/refetch loading and success/error states. Criteria: consistency of collection changes, clarity of each item's lifecycle, and isolated unit-testability of update logic. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useState` — мне нужно сохранять только одну переменную.
- **Concepts explained:** `useState` keeps collection updates in component callbacks, while `useReducer` separates state transitions into named actions and can keep lifecycle updates in one pure function.
- **TODO:** read the `useState` and `useReducer` sections in `docs/hooks.md`, compare how each handles add/remove plus `idle/loading/success/error`, then replace this entry's justification with the student's own reason.

## 2026-12-09 — Saved-locations persistence boundary

- **Did:** chose the boundary for persisting saved locations.
- **Options considered:** keeping localStorage reads/writes inline in `App`, or extracting reusable `useLocalStorage` hook logic. Criteria: reusability and testability. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Custom hook `useLocalStorage` — модульность.
- **Concepts explained:** a custom hook extracts stateful logic without becoming a component; it can be reused and tested independently.
- **TODO:** implement the hook as a separate TypeScript module, then connect it to saved locations.

## 2026-12-09 — Testing strategy

- **Did:** chose the initial testing focus for the saved-locations feature.
- **Options considered:** pure update logic, user-visible behavior with RTL and `userEvent`, or combining both. Criteria: which behavior is most important to verify and avoiding tests coupled to implementation details. Reading: `docs/README.md` → Vitest, RTL, and network mocking.
- **Decision & justification:** Pure update logic — будем тестировать только сохранённые места.
- **Concepts explained:** pure update logic can be tested independently, while RTL tests should assert user-visible behavior; external calls should be mocked so tests do not use the real network.
- **TODO:** later expand coverage to component behavior and the `useLocalStorage` hook; keep the task's ≥80% statement coverage and ≥50% branch/function/line thresholds in view.

## 2026-12-09 — Light weather dashboard styles

- **Did:** prepare the starter page with a polished light weather-dashboard visual style.
- **Options considered:** glass dark theme, light weather theme, and minimal flat layout. Criteria: mood, contrast, responsiveness, and maintainability. Reading: current starter markup and browser preview.
- **Decision & justification:** Light weather theme — without a strong design preference, it fits a test application.
- **Concepts explained:** CSS classes keep visual behavior out of component state; a separate stylesheet centralizes layout and responsive rules.
- **TODO:** review the browser preview, then continue into feature implementation.

## 2026-12-09 — Weather data service

- **Did:** selected and will implement a separate weather API service using the Open-Meteo endpoint.
- **Options considered:** async functions in a standalone module or a React `useWeather` hook. Criteria: reuse by search and per-location refetch, request testability, and separation of network logic from UI. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks.
- **Decision & justification:** Async functions in a separate module — для начала чтобы просто получать данные.
- **Concepts explained:** a standalone service owns URL construction and response validation, so components can handle loading, errors, and UI independently.
- **TODO:** add typed Open-Meteo response models, request validation, AbortSignal support, and a mocked unit test.

## 2026-12-09 — City geocoding service

- **Did:** added city-name geocoding and wired search submission to coordinates and weather lookup.
- **Options considered:** storing the OpenWeather API key in source versus reading `VITE_OPENWEATHER_API_KEY` from local environment configuration. Criteria: security, deployment flexibility, and key rotation. Reading: Vite environment variables and the assignment API requirements.
- **Decision & justification:** `VITE_OPENWEATHER_API_KEY` in `.env.local` — safer.
- **Concepts explained:** Vite exposes `VITE_*` variables to browser code at build time, while `.local` and `.env` files are ignored from source; geocoding still must run through HTTPS and should use cleanup for stale requests.
- **TODO:** create `.env.local` from `.env.example` locally, verify real geocoding and add response validation if needed.

## 2026-12-10 — Current-city lookup approach

- **Did:** selected browser geolocation as the location source; implementation is paused pending a compatible reverse-geocoding access method.
- **Options considered:** IPinfo Lite (country-level data only), IP geolocation with city data, or browser geolocation with a reverse city lookup; for API access, direct API Ninjas request, a keyless public service, or a backend proxy. Criteria: whether the response includes a city, location precision and permission behavior, API-key exposure, and the assignment's no-backend constraint.
- **Decision & justification:** Browser geolocation with reverse lookup — chosen as easier; a public reverse-geocoding service without an API key — chosen as safer than exposing a key in browser requests.
- **Concepts explained:** Vite `VITE_*` variables are included in browser-visible code/requests; `.env.local` only keeps them out of source control. API Ninjas City API finds cities within coordinate bounds, not via a single reverse-geocoding coordinate pair.
- **TODO:** implement and verify the IP-based initial lookup; user location is approximate and no browser permission prompt is involved.

## 2026-12-10 — IPStack location provider

- **Did:** selected IPStack for the default city lookup by public IP; the app will fetch weather for the returned coordinates.
- **Options considered:** IP-based location through IPStack or browser geolocation followed by reverse lookup. Criteria: accuracy, whether browser permission is requested, and credential exposure. Reading: IPStack API documentation and pricing.
- **Decision & justification:** IPStack by public IP, without a browser permission prompt and with a browser-visible key — для тестов; the key will be restricted or rotated.
- **Concepts explained:** IPStack requester lookup estimates city and coordinates from the request's public IP; direct browser requests expose the access key and do not use browser geolocation permission.
- **TODO:** rotate/restrict the provided key, then add the replacement to `.env.local` locally. The provided key was removed from local configuration; no live IPStack request was made for verification.

## 2026-12-10 — Weather card metrics and temperature rounding

- **Did:** selected humidity, apparent temperature, wind speed, and precipitation; show both current conditions and hourly data; round temperature to the nearest whole degree.
- **Options considered:** choose a subset of current metrics or all four; current conditions or hourly forecast (or both); nearest whole degree or one decimal. Criteria: usefulness, card readability, and unit correctness for metric/imperial. Reading: Open-Meteo API docs and `docs/TASK.md` → Feature 3.
- **Decision & justification:** all four metrics, current plus hourly, and whole-degree rounding — красивый интерфейс.
- **Concepts explained:** the current UI was reading the last element of the hourly forecast array, which is not the current observation.
- **TODO:** none; hourly metric selection was finalized below.

## 2026-12-10 — Hourly forecast presentation

- **Did:** selected a horizontal hourly forecast strip for the next 24 hours.
- **Options considered:** horizontal strip or vertical list; 6, 12, or 24-hour horizon. Criteria: scanability, mobile behavior, and amount of detail visible. Reading: Open-Meteo API docs.
- **Decision & justification:** horizontal strip, 24 hours — красиво.
- **Concepts explained:** an hourly forecast uses time-indexed arrays; the UI needs a deliberate display window and responsive layout.
- **TODO:** none; current/hourly data and unit conversion implemented below.

## 2026-12-10 — Hourly metric detail

- **Did:** selected temperature, humidity, feels-like, wind, and precipitation for each hourly forecast item.
- **Options considered:** temperature only, all selected metrics, or a subset per hour. Criteria: timeline readability and forecast completeness. Reading: Open-Meteo API docs.
- **Decision & justification:** temperature plus all four selected metrics in every hourly cell — красиво.
- **Concepts explained:** each hourly field is an indexed array; values at the same index belong to the same forecast time.
- **TODO:** none; requested fields and units implemented below.

## 2026-12-10 — Current conditions and hourly weather card

- **Did:** expanded the Open-Meteo service to request current and hourly temperature, feels-like, humidity, wind, and precipitation; added a horizontal 24-hour strip and unit-aware labels; rounded temperatures to whole degrees.
- **Options considered:** requested metrics, current vs hourly vs both, nearest integer vs one decimal; hourly layout/horizon and per-hour metric detail. Criteria: usefulness, readability, mobile layout, and unit correctness. Reading: Open-Meteo API docs and `docs/TASK.md` → Feature 3.
- **Decision & justification:** current plus hourly; all four metrics in each hourly cell; 24-hour horizontal strip; nearest whole degree — «красивый интерфейс» / «красиво».
- **Concepts explained:** Open-Meteo current values are separate from its hourly indexed arrays; same-index array entries belong to the same hour. Imperial settings also require Fahrenheit, mph, and inches.
- **TODO:** none.

## 2026-12-10 — Loading indicator presentation

- **Did:** selected a spinner alongside the loading text; implementation pending.
- **Options considered:** spinner with text, indeterminate progress bar, or skeleton placeholder. Criteria: visibility, screen-reader support, layout stability, and reduced-motion behavior. Reading: `docs/TASK.md` → Feature 3 and `docs/README.md` → Testing strategy.
- **Decision & justification:** spinner with text — «неважно для тестового проекта».
- **Concepts explained:** a loading indicator should communicate the pending state accessibly as well as visually.
- **TODO:** choose whether to add an RTL test for the loading state or defer it.

## 2026-12-10 — Loading indicator test strategy

- **Did:** selected an RTL test for the loading state.
- **Options considered:** test user-visible loading behavior with RTL, verify manually in the browser, or defer testing. Criteria: observable behavior, avoiding implementation details, and the task's testing requirements. Reading: `docs/README.md` → Testing strategy and `docs/TASK.md` → Feature 8.
- **Decision & justification:** Declined — chose an RTL test but gave no reason beyond «правильнее» and «покрыть тестом». Justification still owed.
- **Concepts explained:** RTL can verify accessible, user-visible state without making a network request.
- **TODO:** justification owed.

## 2026-12-10 — Accessible weather loading indicator

- **Did:** replaced the text-only loading output with an accessible status, decorative animated spinner, reduced-motion support, and a focused RTL test.
- **Options considered:** spinner with text, indeterminate progress bar, or skeleton placeholder; RTL behavior test, manual browser check, or defer. Criteria: visibility, screen-reader support, layout stability, reduced-motion behavior, and meaningful user-visible assertions. Reading: `docs/TASK.md` → Features 3 and 8; `docs/README.md` → Testing strategy.
- **Decision & justification:** spinner with text — «неважно для тестового проекта»; RTL test chosen, justification still owed.
- **Concepts explained:** the status role announces the loading message politely; the decorative spinner is hidden from assistive technology; reduced-motion preferences disable its animation.
- **TODO:** RTL test justification owed.

## 2026-12-10 — Saved locations state tool

- **Did:** revisited the state choice now that each saved location has its own refetch lifecycle; implementation pending.
- **Options considered:** `useState` with immutable collection updates or `useReducer` with explicit add/remove/refetch transitions. Criteria: keeping collection updates consistent, expressing per-item statuses, and testing transitions separately. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`); `docs/TASK.md` → Feature 4.
- **Decision & justification:** `useReducer` — «по тз».
- **Concepts explained:** a reducer applies named actions to a collection and can keep item status transitions in one pure function.
- **TODO:** sketch and implement the reducer, persistence, and per-item refetch.

## 2026-12-10 — Saved page navigation

- **Did:** selected URL-based navigation for the dashboard and saved-locations page; implementation pending.
- **Options considered:** switch views with React state or use React Router with separate URLs. Criteria: direct links, browser Back/Forward, and whether a reusable routing dependency is useful. Reading: `docs/TASK.md` → Features 2 and 4; official React Router installation docs.
- **Decision & justification:** React Router — «чтобы использовать в будущем задании».
- **Concepts explained:** a router maps URLs to rendered views and integrates navigation with browser history.
- **TODO:** choose route paths and build the saved page.

## 2026-12-10 — Saved locations testing strategy

- **Did:** selected reducer tests, RTL user flows, and persistence-hook tests; implementation pending.
- **Options considered:** reducer transitions only, reducer plus RTL flows and persistence, or RTL flows only. Criteria: isolated state transitions, user-visible save/remove/refetch/navigation behavior, persistence, network mocking, and task coverage requirements. Reading: `docs/README.md` → Testing strategy and `docs/TASK.md` → Feature 8.
- **Decision & justification:** reducer + RTL flows + persistence hook — «мы должны охватить тестами всё».
- **Concepts explained:** reducer tests verify pure transitions while RTL tests observe user-facing behavior; external requests should be mocked.
- **TODO:** add focused tests for the reducer, saved page interactions, and storage hook.

## 2026-12-10 — Saved weather refetch lifecycle

- **Did:** selected per-item request cancellation and an effect inside each saved-list item; implementation pending.
- **Options considered:** cancel stale requests with `AbortController` or ignore stale results; keep `useEffect` in the item component or extract a custom hook. Criteria: cancellation on overlapping requests/removal, reuse, testability, and avoiding unnecessary abstraction. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks; `docs/TASK.md` → Feature 6.
- **Decision & justification:** `AbortController` — «надёжнее»; effect in the SavedList item component — «простота».
- **Concepts explained:** an effect cleanup can abort a request when its item unmounts or a newer refresh replaces it.
- **TODO:** sketch the reducer/storage, save action, route, and per-item refresh flow before implementation.

## 2026-12-10 — Saved page data flow

- **Did:** sketched persistence and per-item refetch behavior; implementation pending.
- **Options considered:** persist transient request status alongside saved weather or persist stable location/cache data and restore a non-loading status; use the selected router path for the saved page. Criteria: avoid restoring stale in-progress requests and keep the requested page directly addressable. Reading: `docs/TASK.md` → Features 4–6 and official React Router docs.
- **Decision & justification:** initialize the saved collection from `useLocalStorage`, persist collection changes, and do not persist transient `loading` status; use `/saved-locations` — «как в тз».
- **Concepts explained:** an in-progress request is runtime state; on a fresh page load there is no request to resume.
- **TODO:** decide duplicate-save behavior, what remains visible after a failed refresh, and the per-item loading presentation.

## 2026-12-10 — Saved-list interaction behavior

- **Did:** selected duplicate-save, refresh-error, and item-loading behavior; implementation pending.
- **Options considered:** allow duplicate locations, prevent duplicates, or replace an existing entry; preserve cached weather on refresh failure or clear it; show a spinner with text or a skeleton while refreshing. Criteria: list clarity, availability of cached information, stale-data risk, and consistency of loading UI. Reading: `docs/TASK.md` → Features 3, 4, and 6.
- **Decision & justification:** update an existing location — «красивее»; keep cached weather with an error message — «чтобы если что у пользователя остались хотя бы старые данные»; spinner with text — «красивее».
- **Concepts explained:** a failed refresh can be represented separately from a prior successful cache, so the last known weather can remain visible alongside the error.
- **TODO:** choose the identity fields for matching an existing location and which fields are replaced on save.

## 2026-12-10 — Saved-location identity and update

- **Did:** selected the matching rule and replacement behavior for saving a city that already exists.
- **Options considered:** match by exact coordinates, normalized city name, or both; replace all saved fields or preserve the previous units. Criteria: avoiding duplicates, distinguishing same-name places, and honoring the current search units. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** match by normalized city name — «практичнее»; replace all fields, including units — «город должен остаться».
- **Concepts explained:** normalization lets case and surrounding whitespace differences compare as the same city name.
- **TODO:** implement this identity rule in the reducer.

## 2026-12-10 — Saved-location reducer foundation

- **Did:** added the typed saved-location model and a pure reducer for add/update, remove, and per-item refresh status transitions; covered reducer behavior with focused unit tests.
- **Options considered:** `useState` or `useReducer`; duplicate matching by coordinates/name; preserve or clear cached weather on refresh failure. Criteria and reading are recorded in the corresponding decisions above (`docs/hooks.md` → `useReducer`; `docs/TASK.md` → Feature 4).
- **Decision & justification:** useReducer — «по тз»; normalized city-name matching — «практичнее»; replace existing fields including units — «город должен остаться»; retain cached weather on error — «чтобы если что у пользователя остались хотя бы старые данные».
- **Concepts explained:** reducer actions make collection and status transitions pure and directly testable; failed refreshes can retain the last successful weather value.
- **TODO:** connect reducer state to `useLocalStorage`, add save/remove/refetch UI, and wire React Router routes.

## 2026-12-10 — Reducer persistence boundary

- **Did:** selected the persistence-hook boundary for the saved collection; implementation pending.
- **Options considered:** let `useLocalStorage` own reducer state and persistence, or keep reducer state in the app and use a separate load/save hook. Criteria: avoiding duplicate state, responsibility of the custom hook, and testability. Reading: `docs/hooks.md` → Custom Hooks and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useLocalStorage` owns the reducer and persistence — «практичнее».
- **Concepts explained:** a custom hook can combine reducer state and persistence while exposing state and dispatch to its caller.
- **TODO:** implement storage hydration and persistence without saving transient request status.

## 2026-12-10 — Saved-location persistence hook

- **Did:** implemented `useLocalStorage` to hydrate reducer state, persist stable location/cache fields, and reconstruct `success` or `idle` without storing transient status/error; added hook tests.
- **Options considered:** hook-owned reducer/persistence or app-owned reducer with a separate persistence effect. Criteria and reading are recorded above (`docs/hooks.md` → Custom Hooks and `useReducer`).
- **Decision & justification:** `useLocalStorage` owns reducer and persistence — «практичнее»; transient request state is not persisted.
- **Concepts explained:** a codec separates persisted data from runtime-only state; cached weather determines the restored non-loading status.
- **TODO:** connect persistence to the save action and saved page.

## 2026-12-10 — SavedList item interactions

- **Did:** added the saved-list UI with empty state, cached weather, remove action, per-item refresh/loading/error behavior, and cancellation on item unmount; extended the weather API model to include the saved weather code.
- **Options considered:** selected behavior is recorded above: update existing cities by normalized name, preserve cached weather on refresh failure, show a spinner, disable repeat refresh during loading, use an in-item effect with `AbortController`. Reading: `docs/TASK.md` → Features 3, 4, and 6; `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** spinner and update existing city — «красивее»; keep old weather on failure — «чтобы если что у пользователя остались хотя бы старые данные»; `AbortController` — «надёжнее»; in-item effect — «простота».
- **Concepts explained:** each saved item owns an effect keyed by its request inputs; removing the item aborts its in-flight request. Imperial API temperatures are converted back to Celsius for the fixed cached-weather shape.
- **TODO:** wire the saved list into `/saved-locations`, connect the App save button, and add route-level tests.

## 2026-12-10 — Saved locations page and save action

- **Did:** integrated the reducer-backed persistence hook into App; added the save-current-weather action, React Router links and routes (`/` and `/saved-locations`), and direct-route/save-flow tests.
- **Options considered:** state-based view switching or React Router; selected route path `/saved-locations`; reducer-owned persistence; the options and criteria are recorded above. Reading: `docs/TASK.md` → Features 2, 4, and 5; official React Router docs.
- **Decision & justification:** React Router — «чтобы использовать в будущем задании»; `/saved-locations` — «как в тз»; persist stable location/cache data without transient request state.
- **Concepts explained:** `BrowserRouter` maps browser URLs to page components; saved weather is normalized to Celsius even when the search used imperial units.
- **TODO:** saved-list feature and route-level interactions implemented; review the browser experience and coverage thresholds.

## 2026-12-10 — Error Boundary design

- **Did:** this decision was not reached during the saved-locations work.
- **Options considered:** boundary placement, fallback/recovery behavior, and what to log versus show. Reading: `docs/README.md` → Error Boundary link.
- **Decision & justification:** Unresolved (not the student's call) — the Error Boundary feature was not part of this implementation step.
- **Concepts explained:** none.
- **TODO:** revisit when implementing the Error Boundary feature.

## 2026-12-11 — Error Boundary behavior

- **Did:** chose to limit the boundary to the dashboard content, show an error message with a retry action, and log caught errors through `console.error`; implementation pending.
- **Options considered:** place the boundary around the whole app, each route, or dashboard content; offer retry, navigation home, or page reload; log with `console.error` or a logging callback. Criteria: which UI should remain available after a failure, how users recover, and how the failure is recorded. Reading: `docs/README.md` → Error Boundary and `docs/TASK.md` → Feature 7.
- **Decision & justification:** dashboard-only, message + retry, and `console.error` — «проще».
- **Concepts explained:** an Error Boundary catches errors thrown while descendants render and replaces that subtree with fallback UI.
- **TODO:** implement the boundary and the App error-test trigger.

## 2026-12-11 — Error Boundary and test trigger

- **Did:** added a class Error Boundary around the dashboard, a clear fallback with retry, error logging, and an App button that throws from a child render; added an RTL flow test for fallback, logging, and recovery.
- **Options considered:** implementation follows the prior choice: dashboard-only boundary, message + retry, and `console.error`. Reading: `docs/README.md` → Error Boundary and `docs/TASK.md` → Feature 7.
- **Decision & justification:** dashboard-only, message + retry, and `console.error` — «проще».
- **Concepts explained:** Error Boundaries catch render errors in descendant components, but not errors thrown directly by event handlers; the test button changes child state so the error occurs during rendering.
- **TODO:** none.

## 2026-12-11 — Error details and trigger placement

- **Did:** selected the fallback detail and the test trigger's position; implementation pending.
- **Options considered:** place the trigger under the heading, navigation, or weather card; show a stable app-defined error code or the caught `Error.message`. Criteria: discoverability of the test action, clarity for users, and whether the displayed value is truly a code or a message. Reading: `docs/README.md` → Error Boundary and `docs/TASK.md` → Feature 7.
- **Decision & justification:** display only the caught message with the accurate label “Error message” — «практичнее»; place the trigger under the heading, with no placement-specific justification given.
- **Concepts explained:** JavaScript `Error` provides a `message`, not a standard `code` field; a custom code would need to be defined separately.
- **TODO:** apply the selected placement and fallback label.

## 2026-12-11 — Error message display and trigger position

- **Did:** moved the test trigger beneath the dashboard title and displayed the caught `Error.message` in the fallback under the label “Error message”; updated the RTL assertion.
- **Options considered:** see the preceding entry for placement and error-detail options and criteria.
- **Decision & justification:** show the caught message — «практичнее»; trigger below the title — placement selected, reason not separately stated.
- **Concepts explained:** the boundary keeps the caught error message in its state for fallback rendering; the message is distinct from a standardized error code.
- **TODO:** none.

## 2026-12-12 — GitHub Pages deployment target

- **Did:** selected the GitHub Pages project-site URL `https://yeeee1.github.io/yeeee1-react-setup/`; deployment configuration changes are pending.
- **Options considered:** publish at a repository path (`/<repository>/`) or at a domain root (`/`). Criteria: the actual Pages URL and how Vite resolves built asset paths. Reading: `docs/TASK.md` → Deploy and `README.md` → pnpm workflow.
- **Decision & justification:** GitHub Pages project site — `https://yeeee1.github.io/yeeee1-react-setup/`.
- **Concepts explained:** Vite's `base` must match the path prefix where a static app is hosted.
- **TODO:** align Vite `base` and the Pages workflow with this URL; avoid an out-of-sync npm lockfile in this pnpm-only project.

## 2026-12-12 — GitHub Pages package manager

- **Did:** chose to update the Pages workflow to use pnpm, align Vite's base with the project-site path, and exclude the stale npm lockfile; implementation pending.
- **Options considered:** keep the workflow on npm with a matching npm lockfile, or use the repository's existing pnpm manifest/lockfile and update the workflow. Criteria: dependency lockfile consistency, the repository's enforced package manager, and a successful Pages build. Reading: `README.md` → Quick start and Husky hooks; `docs/TASK.md` → Deploy.
- **Decision & justification:** update the workflow to pnpm and exclude the stale npm lockfile — «так правильнее».
- **Concepts explained:** `npm ci` requires a lockfile that exactly matches `package.json`; Vite assets must use the GitHub Pages project path.
- **TODO:** implement and validate the deployment configuration, then commit and push it.

## 2026-12-12 — GitHub Pages base path clarification

- **Did:** paused deployment changes because the selected Vite base `/functional-components_yeeeeee1/` does not match the repository path, and the exact hosted URL was not confirmed.
- **Options considered:** use the Pages path derived from the repository name or use the branch-name path only if a separate host/repository is configured for it. Criteria: the URL actually served by Pages and whether built assets resolve beneath that URL. Reading: `docs/TASK.md` → Deploy and GitHub Pages project-site URL behavior.
- **Decision & justification:** Declined — retained `/functional-components_yeeeeee1/` but declined to clarify the exact hosted URL; justification still owed.
- **Concepts explained:** GitHub Pages project-site paths are based on the repository name, not the source branch.
- **TODO:** confirm the exact served URL before committing or deploying.

## 2026-12-14 — Router base path for GitHub Pages

- **Did:** set `BrowserRouter`'s `basename` from Vite's `BASE_URL` so routes resolve beneath the GitHub Pages project path.
- **Options considered:** explicitly set the repository path or derive it from `import.meta.env.BASE_URL`. Criteria: keep the router's path prefix aligned with Vite's configured deployment base. Reading: `vite.config.ts` → `base`; `src/main.tsx` → `BrowserRouter`.
- **Decision & justification:** use `import.meta.env.BASE_URL` — «практичнее».
- **Concepts explained:** Vite's asset base and React Router's basename serve different purposes but must use the same project-site prefix.
- **TODO:** verify routing on the deployed Pages URL after the next workflow run.

## 2026-12-14 — OpenWeather key in Pages build

- **Did:** configured the GitHub Pages build to receive `VITE_OPENWEATHER_API_KEY` from a GitHub Actions secret.
- **Options considered:** keep OpenWeather geocoding and pass its key through Actions, or replace it with a key-free geocoder. Criteria: the task's key-free API guidance, deployment without credentials, and exposure of `VITE_*` values in the client bundle. Reading: `docs/TASK.md` → API guidance.
- **Decision & justification:** keep OpenWeather and pass the key through a GitHub Secret — «практичнее».
- **Concepts explained:** Actions secrets keep values out of the repository, but `VITE_*` values are included in browser-visible build output.
- **TODO:** rotate the credential shown in the editor selection, set the replacement as an Actions secret, and verify city search on Pages.

## 2026-12-14 — Hash routing for GitHub Pages refresh

- **Did:** selected hash-based routing to allow direct reloads of nested routes on GitHub Pages.
- **Options considered:** retain `BrowserRouter` and add a Pages `404.html` fallback, use `HashRouter`, or move to hosting with SPA rewrites. Criteria: URL format, direct navigation/reload behavior, and hosting constraints. Reading: `docs/TASK.md` → Deploy; React Router documentation for `BrowserRouter` and `HashRouter`.
- **Decision & justification:** use `HashRouter` — «так лучше».
- **Concepts explained:** the fragment after `#` is handled by the browser and is not sent as a path to the static server, so Pages serves the app root on nested-route reloads.
- **TODO:** verify that `/#/saved-locations` loads and survives refresh on the deployed site.

## 2026-12-14 — Hash route regression test

- **Did:** changed the entry point to `HashRouter` and added an RTL regression test for opening the saved-locations route from a hash URL.
- **Options considered:** retain `BrowserRouter` with a Pages fallback, use `HashRouter`, or use a host with SPA rewrites; the URL and hosting criteria are recorded above.
- **Decision & justification:** use `HashRouter` — «так лучше».
- **Concepts explained:** a hash route keeps the browser URL state while the static host receives only the app-root request.
- **TODO:** deploy the change and verify a hard refresh at `/#/saved-locations`.
