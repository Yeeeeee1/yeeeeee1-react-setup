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
