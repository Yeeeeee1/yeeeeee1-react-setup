# Decision log — Mini-shop (Task 3)

## 2026-12-26 — State library

- **Did:** Confirmed the existing state-management direction; no feature implementation changed.
- **Options considered:** Redux Toolkit vs Zustand; criteria covered structure vs boilerplate, selective subscriptions, immutability, tooling/persistence, testing/reset, and pairing with the later query library. Reading: `docs/state-management.md`.
- **Decision & justification:** Redux Toolkit — я уже выбрал redux.
- **Concepts explained:** Redux Toolkit is currently the configured library in `src/store/index.ts`.
- **TODO:** Decide the cart store shape and persistence approach before implementing the cart page.

## 2026-12-26 — Cart item shape

- **Did:** No implementation changed yet.
- **Options considered:** Store `{ id, quantity }` and resolve product details from products state vs. store a copy of each `Product` in cart items. Reading: `docs/state-management.md`.
- **Decision & justification:** Store only `id + quantity` — меньше храним в сторе, а подгружаем продукт уже с апи.
- **Concepts explained:** A cart item can hold references to product data; totals can be derived from quantities and product prices instead of storing duplicated derived values.
- **TODO:** Decide cart persistence before adding Redux cart actions and the cart route.

## 2026-12-26 — Cart persistence

- **Did:** No implementation changed yet.
- **Options considered:** Redux middleware/store subscription for hydration and persistence vs. custom hook or logic syncing localStorage. Reading: `docs/state-management.md`.
- **Decision & justification:** Redux middleware/store subscription — даёт больше инструментов для работы с хранилищем данных.
- **Concepts explained:** Persistence belongs in the state setup so cart state is restored into the store and future cart actions remain a consistent source of truth.
- **TODO:** Confirm the existing router direction, then implement the cart slice and `/cart` page.

## 2026-12-26 — Router for the cart page

- **Did:** No implementation changed yet.
- **Options considered:** TanStack Router, React Router, or no router. Reading: `docs/router.md`.
- **Decision & justification:** TanStack Router — проще в использовании чем react router.
- **Concepts explained:** A dedicated `/cart` route lets the cart remain accessible across navigation while the store keeps the cart data.
- **TODO:** Implement a Redux cart slice, localStorage persistence, `/cart` route, navigation, and quantities/totals.
