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
