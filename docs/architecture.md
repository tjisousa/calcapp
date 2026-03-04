# Architecture

## Folder Structure

```
src/
├── features/        # Feature modules (budget, categories, charts, currency, expenses, theme)
│   └── <feature>/
│       ├── components/   # Feature-specific components
│       ├── context/      # React context + reducer
│       ├── hooks/        # Custom hooks
│       ├── services/     # Business logic, API calls
│       ├── types/        # TypeScript types
│       └── index.ts      # Public API barrel export
├── pages/           # Route-level page components
├── shared/          # Cross-feature utilities
│   ├── components/  # Reusable UI (Layout, SearchBar, ErrorBoundary)
│   ├── hooks/       # Shared hooks (useLocalStorage, useSearch, usePagination)
│   ├── services/    # Storage abstraction
│   ├── constants/   # App-wide constants
│   └── types/       # Shared types
└── App.tsx          # Router + provider tree
```

## State Management

Split context pattern with `useReducer`:

- **ExpenseContext** — split into `ExpenseStateContext` + `ExpenseDispatchContext`
- **BudgetContext** — split into `BudgetStateContext` + `BudgetDispatchContext`
- **CurrencyContext** — split into `CurrencyStateContext` + `CurrencyActionsContext`
- **ThemeContext** — split into `ThemeStateContext` + `ThemeToggleContext`

Components that only dispatch actions don't re-render when state changes.

## Provider Tree

```
ErrorBoundary
  └── ThemeProvider
        └── CurrencyProvider
              └── BudgetProvider
                    └── ExpenseProvider
                          └── RouterProvider
```

Order matters: inner providers may depend on outer ones.

## Data Flow

```
User Action → dispatch(action) → reducer → new state → useEffect → debounced localStorage write
Page Load → localStorage.getItem → initial state → render
```

## Storage

`LocalStorageService` implements `StorageService` interface. Schema versioning (currently v4) handles migrations across versions. All writes are debounced (300ms) to avoid excessive I/O.

## Code Splitting

`ChartsPage` is lazy-loaded via `React.lazy()` because Recharts adds ~150KB. Other pages load eagerly since they're small.

## Key Patterns

- Barrel exports via `index.ts` for each feature
- Hooks expose feature API: `useExpenses()`, `useBudget()`, `useCurrency()`
- Components receive data via props, not direct context access (except at page level)
- `useMemo` for computed values (filtered lists, totals, sorted data)
- `React.memo` on list items to prevent unnecessary re-renders
