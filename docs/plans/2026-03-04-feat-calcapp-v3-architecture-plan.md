---
title: "CalcApp v3 - Architecture & Refactoring"
type: feat
date: 2026-03-04
deadline: 2026-03-06
parent_plan: docs/plans/2026-03-04-feat-calcapp-expense-tracker-training-material-plan.md
branch: v3-architecture
builds_on: v2-requirements
---

# CalcApp v3 - Architecture & Refactoring

## Overview

Major refactoring with **no new user-facing features** — the app works identically but the code is significantly better organized. Introduces feature-based folder structure, useReducer with split Context (React official recommendation), custom hooks, a formal StorageService interface, error boundaries, and strict TypeScript.

**Teaching goals:** Critical analysis of existing code, identifying improvement areas, refactoring, robust patterns, project organization.

**Course context:** Session 4 - Iteration 2. Students learn iterative and incremental improvement through code analysis and refactoring.

**Git strategy:** Separate file moves and content changes into different commits. First commit: move files to new structure (no code changes). Second commit: extract hooks/context/etc. This makes the diff teachable.

## Prerequisites

- Branch `v2-requirements` is complete and all tests pass
- Working features: CRUD (add/edit/delete), custom categories, sorting, search, monthly summary
- Flat `src/components/` folder structure
- State managed via `useState` in page components
- Direct `localStorage` calls in `src/utils/storage.ts`
- All form inputs have labels and ARIA attributes (NFRs from v2)

## Data Model

No changes to the data model. The `Expense` interface and `StorageSchema` remain the same as v2. The refactoring only changes how data is managed and accessed, not the data structure itself.

## Step-by-Step Implementation

### Step 1: Plan the restructure

Before writing any code, create the target folder structure. Map every existing file to its new location:

| Current Location | New Location |
|-----------------|--------------|
| `src/components/ExpenseForm.tsx` | `src/features/expenses/components/ExpenseForm.tsx` |
| `src/components/ExpenseList.tsx` | `src/features/expenses/components/ExpenseList.tsx` |
| `src/components/ExpenseItem.tsx` | `src/features/expenses/components/ExpenseItem.tsx` |
| `src/components/MonthlySummary.tsx` | `src/features/expenses/components/MonthlySummary.tsx` |
| `src/components/CategoryManager.tsx` | `src/features/categories/components/CategoryManager.tsx` |
| `src/components/SearchBar.tsx` | `src/shared/components/SearchBar.tsx` |
| `src/components/Layout.tsx` | `src/shared/components/Layout.tsx` |
| `src/types/expense.ts` | `src/features/expenses/types/expense.ts` |
| `src/utils/storage.ts` | `src/shared/services/LocalStorageService.ts` |

New files to create (in commit 2):
- `src/features/expenses/context/ExpenseContext.tsx`
- `src/features/expenses/context/expenseReducer.ts`
- `src/features/expenses/hooks/useExpenses.ts`
- `src/features/expenses/index.ts`
- `src/features/categories/hooks/useCategories.ts`
- `src/features/categories/index.ts`
- `src/shared/components/ErrorBoundary.tsx`
- `src/shared/components/FallbackUI.tsx`
- `src/shared/hooks/useLocalStorage.ts`
- `src/shared/hooks/useSearch.ts`
- `src/shared/services/StorageService.ts`
- `src/shared/constants/index.ts`
- `src/shared/types/index.ts`

### Step 2: Commit 1 — File moves only (no code changes)

Move all existing files to the new feature-based structure. Update only import paths — no logic changes. This commit should produce a clean diff that shows only file renames and import path updates.

1. Create the directory structure:
   ```
   src/features/expenses/components/
   src/features/expenses/types/
   src/features/categories/components/
   src/shared/components/
   src/shared/services/
   ```

2. Move files (update imports in each moved file and in files that import them):
   - Move expense-related components to `src/features/expenses/components/`
   - Move `CategoryManager.tsx` to `src/features/categories/components/`
   - Move `SearchBar.tsx` and `Layout.tsx` to `src/shared/components/`
   - Move `expense.ts` to `src/features/expenses/types/`
   - Move `storage.ts` to `src/shared/services/LocalStorageService.ts`

3. Update all import paths in:
   - `src/pages/Dashboard.tsx`
   - `src/pages/AddExpense.tsx`
   - `src/App.tsx`
   - All moved component files that import from each other

4. Update all test import paths in:
   - `tests/components/*.test.tsx`
   - `tests/acceptance/*.test.tsx`
   - `tests/utils/storage.test.ts`

5. Run all tests — they must still pass with no logic changes.

6. Commit: "refactor: restructure to feature-based folder layout"

### Step 3: Extract constants and shared types

**File:** `src/shared/constants/index.ts`

```typescript
export const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'] as const;
export const FALLBACK_CATEGORY = 'Other';
export const STORAGE_KEY = 'calcapp-data';
export const SCHEMA_VERSION = 2;
export const BASE_CURRENCY = 'EUR' as const;
```

**File:** `src/shared/types/index.ts`

```typescript
export type { Expense, ExpenseId, CurrencyCode, StorageSchema } from '../features/expenses/types/expense';
```

Remove hardcoded strings from component files and replace with constant imports.

### Step 4: Create StorageService interface + implementation (TDD)

**File:** `src/shared/services/StorageService.ts`

```typescript
import type { Expense } from '../../features/expenses/types/expense';

export interface StorageService {
  getExpenses(): Expense[];
  saveExpenses(expenses: Expense[]): void;
  getCategories(): string[];
  saveCategories(categories: string[]): void;
  getSchemaVersion(): number;
}
```

**File:** `src/shared/services/LocalStorageService.ts`

Refactor the existing `storage.ts` functions into a class implementing `StorageService`:

```typescript
export class LocalStorageService implements StorageService {
  getExpenses(): Expense[] { ... }
  saveExpenses(expenses: Expense[]): void { ... }
  getCategories(): string[] { ... }
  saveCategories(categories: string[]): void { ... }
  getSchemaVersion(): number { ... }
}

// Default instance for convenience
export const storageService = new LocalStorageService();
```

Update tests in `tests/utils/storage.test.ts` to test via the class interface. This enables future migration (e.g., IndexedDB) without changing consumers.

### Step 5: Create the expense reducer

**File:** `src/features/expenses/context/expenseReducer.ts`

```typescript
import type { Expense } from '../types/expense';

export interface ExpenseState {
  expenses: Expense[];
}

export type ExpenseAction =
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'EDIT_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }   // payload = expense id
  | { type: 'SET_EXPENSES'; payload: Expense[] };

export function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'EDIT_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(e =>
          e.id === action.payload.id ? action.payload : e
        ),
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(e => e.id !== action.payload),
      };
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    default:
      return state;
  }
}
```

Write tests for the reducer (`tests/features/expenses/expenseReducer.test.ts`):
- ADD_EXPENSE adds to list
- EDIT_EXPENSE replaces matching expense
- DELETE_EXPENSE removes by id
- SET_EXPENSES replaces entire list
- Unknown action returns state unchanged

### Step 6: Create split Context (React official recommendation)

**File:** `src/features/expenses/context/ExpenseContext.tsx`

```typescript
import { createContext, useContext, useReducer, useEffect, type Dispatch, type ReactNode } from 'react';
import { expenseReducer, type ExpenseState, type ExpenseAction } from './expenseReducer';
import { storageService } from '../../../shared/services/LocalStorageService';

const ExpenseStateContext = createContext<ExpenseState | null>(null);
const ExpenseDispatchContext = createContext<Dispatch<ExpenseAction> | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, {
    expenses: storageService.getExpenses(),
  });

  // Sync to localStorage on state changes
  useEffect(() => {
    storageService.saveExpenses(state.expenses);
  }, [state.expenses]);

  return (
    <ExpenseStateContext value={state}>
      <ExpenseDispatchContext value={dispatch}>
        {children}
      </ExpenseDispatchContext>
    </ExpenseStateContext>
  );
}

// Two separate hooks — components that only dispatch don't re-render on state changes
export function useExpenseState() {
  const context = useContext(ExpenseStateContext);
  if (!context) throw new Error('useExpenseState must be used within ExpenseProvider');
  return context;
}

export function useExpenseDispatch() {
  const context = useContext(ExpenseDispatchContext);
  if (!context) throw new Error('useExpenseDispatch must be used within ExpenseProvider');
  return context;
}
```

**Key benefit of split contexts:** Components that only dispatch actions (e.g., ExpenseForm) don't re-render when expenses change. Only components reading state (e.g., ExpenseList) re-render.

### Step 7: Extract custom hooks

**File:** `src/features/expenses/hooks/useExpenses.ts`

```typescript
import { useExpenseState, useExpenseDispatch } from '../context/ExpenseContext';
import type { Expense } from '../types/expense';

export function useExpenses() {
  const { expenses } = useExpenseState();
  const dispatch = useExpenseDispatch();

  const addExpense = (expense: Expense) =>
    dispatch({ type: 'ADD_EXPENSE', payload: expense });

  const editExpense = (expense: Expense) =>
    dispatch({ type: 'EDIT_EXPENSE', payload: expense });

  const deleteExpense = (id: string) =>
    dispatch({ type: 'DELETE_EXPENSE', payload: id });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return { expenses, addExpense, editExpense, deleteExpense, total };
}
```

**File:** `src/features/categories/hooks/useCategories.ts`

```typescript
import { useState, useCallback } from 'react';
import { storageService } from '../../../shared/services/LocalStorageService';
import { FALLBACK_CATEGORY } from '../../../shared/constants';

export function useCategories() {
  const [categories, setCategories] = useState<string[]>(storageService.getCategories());

  const addCategory = useCallback((name: string) => { ... }, [categories]);
  const deleteCategory = useCallback((name: string, reassignExpenses: () => void) => { ... }, [categories]);

  return { categories, addCategory, deleteCategory };
}
```

**File:** `src/shared/hooks/useLocalStorage.ts`

Generic hook for any localStorage-backed state:

```typescript
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] { ... }
```

**File:** `src/shared/hooks/useSearch.ts`

Extract search logic from ExpenseList into a reusable hook:

```typescript
export function useSearch<T>(items: T[], searchFn: (item: T, query: string) => boolean) {
  const [query, setQuery] = useState('');
  const filteredItems = useMemo(
    () => query ? items.filter(item => searchFn(item, query)) : items,
    [items, query, searchFn]
  );
  return { query, setQuery, filteredItems };
}
```

### Step 8: Add Error Boundaries

**File:** `src/shared/components/ErrorBoundary.tsx`

```typescript
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { FallbackUI } from './FallbackUI';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error?: Error; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <FallbackUI error={this.state.error} onReset={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}
```

**File:** `src/shared/components/FallbackUI.tsx`

```typescript
export function FallbackUI({ error, onReset }: { error?: Error; onReset: () => void }) {
  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      <p>{error?.message || 'An unexpected error occurred.'}</p>
      <button onClick={onReset}>Try again</button>
    </div>
  );
}
```

Wrap the app in `ErrorBoundary` in `App.tsx` (around `RouterProvider`).

### Step 9: Add barrel exports

**File:** `src/features/expenses/index.ts`

```typescript
export { ExpenseProvider, useExpenseState, useExpenseDispatch } from './context/ExpenseContext';
export { useExpenses } from './hooks/useExpenses';
export { ExpenseForm } from './components/ExpenseForm';
export { ExpenseList } from './components/ExpenseList';
export { ExpenseItem } from './components/ExpenseItem';
export { MonthlySummary } from './components/MonthlySummary';
export type { Expense, ExpenseId, CurrencyCode } from './types/expense';
```

**File:** `src/features/categories/index.ts`

```typescript
export { useCategories } from './hooks/useCategories';
export { CategoryManager } from './components/CategoryManager';
```

Update all imports in pages and App.tsx to use barrel exports.

### Step 10: Update components to use hooks and context

Refactor all page components and feature components:

1. **`src/pages/Dashboard.tsx`** — remove all `useState` for expenses; use `useExpenses()` hook instead. Remove direct localStorage calls.

2. **`src/pages/AddExpense.tsx`** — use `useExpenses()` for `addExpense` and `editExpense`. Remove direct localStorage calls.

3. **`src/features/expenses/components/ExpenseList.tsx`** — receive expenses via `useExpenses()` hook, not props. Use `useSearch()` for filtering.

4. **`src/features/expenses/components/ExpenseForm.tsx`** — receive `addExpense`/`editExpense` via `useExpenses()` or props from parent.

5. **`src/features/categories/components/CategoryManager.tsx`** — use `useCategories()` hook.

6. **`src/App.tsx`** — wrap router with `ExpenseProvider`:
   ```tsx
   <ErrorBoundary>
     <ExpenseProvider>
       <RouterProvider router={router} />
     </ExpenseProvider>
   </ErrorBoundary>
   ```

### Step 11: Enable strict TypeScript

Update `tsconfig.json`:
- `"strict": true` (should already be set from Vite scaffold)
- `"noUncheckedIndexedAccess": true`
- Ensure no `any` types anywhere in the codebase
- Fix any type errors introduced by strict mode

### Step 12: Update all tests

Update test files for the new structure:

1. Move test files to mirror the new source structure (optional — can also keep flat):
   ```
   tests/
   ├── features/
   │   ├── expenses/
   │   │   ├── expenseReducer.test.ts     # NEW
   │   │   ├── ExpenseForm.test.tsx
   │   │   └── ExpenseList.test.tsx
   │   └── categories/
   │       └── CategoryManager.test.tsx
   ├── shared/
   │   ├── services/
   │   │   └── storage.test.ts
   │   ├── components/
   │   │   └── ErrorBoundary.test.tsx      # NEW
   │   └── hooks/
   │       └── useSearch.test.ts           # NEW
   ├── acceptance/                         # Keep as-is
   ```

2. Update imports in all test files to use new paths/barrel exports.

3. Wrap component renders in test files with `<ExpenseProvider>` where needed.

4. Add new tests:
   - `expenseReducer.test.ts` — test all action types
   - `ErrorBoundary.test.tsx` — test error catching and fallback rendering
   - `useSearch.test.ts` — test filtering behavior

### Step 13: Verify no regressions and commit

1. Run all tests: `npm run test:run` — all must pass
2. Run the app: `npm run dev` — verify all features work identically to v2
3. Commit 2: "refactor: extract hooks, context, services, and error boundaries"

## File Structure

Complete structure after v3:

```
src/
├── features/
│   ├── expenses/
│   │   ├── components/
│   │   │   ├── ExpenseForm.tsx
│   │   │   ├── ExpenseList.tsx
│   │   │   ├── ExpenseItem.tsx
│   │   │   └── MonthlySummary.tsx
│   │   ├── hooks/
│   │   │   └── useExpenses.ts
│   │   ├── context/
│   │   │   ├── ExpenseContext.tsx      # Split state/dispatch
│   │   │   └── expenseReducer.ts
│   │   ├── types/
│   │   │   └── expense.ts
│   │   └── index.ts                   # Barrel export
│   ├── categories/
│   │   ├── components/
│   │   │   └── CategoryManager.tsx
│   │   ├── hooks/
│   │   │   └── useCategories.ts
│   │   └── index.ts                   # Barrel export
├── shared/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── SearchBar.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── FallbackUI.tsx
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   └── useSearch.ts
│   ├── services/
│   │   ├── StorageService.ts          # Interface
│   │   └── LocalStorageService.ts     # Implementation
│   ├── constants/
│   │   └── index.ts
│   └── types/
│       └── index.ts
├── pages/
│   ├── Dashboard.tsx
│   └── AddExpense.tsx
├── App.tsx
├── main.tsx
└── App.css
tests/
├── features/
│   ├── expenses/
│   │   ├── expenseReducer.test.ts
│   │   ├── ExpenseForm.test.tsx
│   │   └── ExpenseList.test.tsx
│   └── categories/
│       └── CategoryManager.test.tsx
├── shared/
│   ├── services/
│   │   └── storage.test.ts
│   ├── components/
│   │   └── ErrorBoundary.test.tsx
│   └── hooks/
│       └── useSearch.test.ts
├── acceptance/
│   ├── fr-001-edit-expense.test.tsx
│   ├── fr-002-categories.test.tsx
│   ├── fr-003-sorting.test.tsx
│   ├── fr-004-search.test.tsx
│   └── fr-005-monthly.test.tsx
```

## Dependencies

No new dependencies. The refactoring uses only React built-in APIs:
- `useReducer` (React)
- `createContext` / `useContext` (React)
- `Component` class for ErrorBoundary (React)

## Tests

| Test File | What It Validates |
|-----------|-------------------|
| `tests/features/expenses/expenseReducer.test.ts` | All reducer actions: ADD, EDIT, DELETE, SET |
| `tests/shared/components/ErrorBoundary.test.tsx` | Error catching, fallback rendering, reset |
| `tests/shared/hooks/useSearch.test.ts` | Search filtering, empty query, case sensitivity |
| All existing tests (updated paths) | No regressions — same behavior, new structure |

### Testing Notes

- All component tests that use `useExpenses()` or `useExpenseState()` must wrap renders in `<ExpenseProvider>`
- Consider creating a test utility: `renderWithProviders()` that wraps in all needed providers
- The reducer tests are pure functions — no need for React rendering

## Acceptance Criteria

- [ ] All existing features work identically (no regressions)
- [ ] Feature-based folder structure is in place (`src/features/`, `src/shared/`)
- [ ] State managed via `useReducer` + split Context (separate `ExpenseStateContext` / `ExpenseDispatchContext`)
- [ ] Custom hooks extracted: `useExpenses`, `useCategories`, `useLocalStorage`, `useSearch`
- [ ] `StorageService` interface with `LocalStorageService` implementation
- [ ] Error boundaries catch and display errors gracefully (FallbackUI)
- [ ] No prop drilling — context provides state
- [ ] All existing tests pass (updated for new structure)
- [ ] New tests added: reducer, ErrorBoundary, useSearch
- [ ] Barrel exports (`index.ts`) for each feature module
- [ ] TypeScript strict mode enabled with no `any` types
- [ ] Constants centralized (no hardcoded strings in components)
- [ ] Refactoring done in 2 commits: file moves first, then code changes

## Verification

```bash
# 1. All tests pass
npm run test:run

# 2. No regressions — app works identically
npm run dev
# → Test every feature from v2:
#   - Add expense, edit expense, delete expense
#   - Category management (add/delete with reassignment)
#   - Sorting (date, amount, category)
#   - Search (filters, composes with sort)
#   - Monthly summary (collapsible)
#   - Keyboard navigation
#   - Responsive layout

# 3. Build succeeds with no TS errors
npm run build

# 4. Verify structure
ls src/features/expenses/
# → components/ hooks/ context/ types/ index.ts
ls src/features/categories/
# → components/ hooks/ index.ts
ls src/shared/
# → components/ hooks/ services/ constants/ types/

# 5. Verify git history
git log --oneline
# → Should show 2 commits:
#   "refactor: extract hooks, context, services, and error boundaries"
#   "refactor: restructure to feature-based folder layout"
```
