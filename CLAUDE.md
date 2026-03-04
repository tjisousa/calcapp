# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # Dev server at http://localhost:5173
npm run build            # TypeScript check + Vite production build
npm run lint             # ESLint (src/ only)
npm run lint:fix         # ESLint auto-fix
npm run format           # Prettier format
npm run format:check     # Prettier check
npm run test             # Vitest watch mode (unit + component + a11y)
npm run test:run         # Vitest single run
npm run test:e2e         # Playwright E2E (starts dev server automatically)
```

Run a single test file: `npx vitest run tests/features/expenses/expenseReducer.test.ts`
Run a single E2E test: `npx playwright test tests/e2e/add-expense.spec.ts`

CI runs: lint, format:check, test:run --coverage, build, then E2E separately.

## Architecture

React 19 + TypeScript SPA using Vite 7. All state is in localStorage (no backend). PWA-enabled via vite-plugin-pwa.

### Feature module structure (`src/features/<feature>/`)

Each feature (expenses, budget, categories, currency, charts, theme) follows the same pattern:
- `context/` — Split context: separate StateContext + DispatchContext (avoids re-renders for dispatch-only consumers)
- `hooks/` — Public API hooks: `useExpenses()`, `useBudget()`, `useCurrency()`
- `components/` — Feature UI components
- `services/` — Business logic (recurring expenses, CSV export, exchange rates)
- `index.ts` — Barrel export (always import features through this)

### Provider nesting order (App.tsx)

`ErrorBoundary > ThemeProvider > CurrencyProvider > BudgetProvider > ExpenseProvider > RouterProvider`

Order matters — inner providers may depend on outer ones.

### Data flow

`dispatch(action) → reducer → new state → useEffect → debounced localStorage write (300ms)`

Storage uses `StorageService` interface with `LocalStorageService` implementation. Schema is versioned (currently v4, see `shared/constants/`).

### Routes

`/` Dashboard, `/add` AddExpense, `/edit/:id` EditExpense, `/categories` Categories, `/budget` BudgetPage, `/charts` ChartsPage (lazy-loaded — Recharts is ~150KB).

## Testing

Tests live in `tests/` mirroring source structure. Test setup is in `tests/setup.ts` (extends vitest matchers with jest-dom + vitest-axe).

- **Unit tests** (`tests/features/`, `tests/shared/`): reducers, services, hooks
- **Component tests** (`tests/components/`): rendering + interactions via Testing Library
- **Acceptance tests** (`tests/acceptance/`): full user workflows, named `fr-XXX-*.test.tsx`
- **Accessibility tests** (`tests/accessibility/`): axe-core WCAG scanning with `toHaveNoViolations()`
- **E2E tests** (`tests/e2e/`): Playwright browser tests, `*.spec.ts`

Use `renderWithProviders()` from `tests/helpers/renderWithProviders.tsx` for component/acceptance tests — it wraps with all providers + MemoryRouter.

## TypeScript

Strict mode enabled with `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`. Core types are in `src/features/expenses/types/expense.ts` (Expense, BudgetLimit, CurrencyCode, RecurringConfig). Shared re-exports via `src/shared/types/`.

## Supported currencies

`CurrencyCode = "EUR" | "USD" | "GBP" | "CHF"`. Base currency is EUR.
