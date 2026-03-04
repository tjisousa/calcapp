---
title: "CalcApp v1 - Skeleton + TDD"
type: feat
date: 2026-03-04
deadline: 2026-03-06
parent_plan: docs/plans/2026-03-04-feat-calcapp-expense-tracker-training-material-plan.md
branch: v1-skeleton
builds_on: main
---

# CalcApp v1 - Skeleton + TDD

## Overview

Build the foundational CalcApp Expense Tracker: a Vite 7 + React 19 + TypeScript app with CRUD operations, routing, localStorage persistence, and full TDD coverage. This is the first branch in the training material and establishes the project scaffold, canonical data model, and testing infrastructure that all subsequent branches build upon.

**Teaching goals:** Planning, TDD/BDD, application skeleton, AI-assisted code review, living documentation.

**Course context:** Session 2 - Iteration 1. Students learn to master the Cursor tool by deriving requirements into an iterative plan and implementing with tests first.

## Prerequisites

- Node.js 20+ installed
- npm available
- Git initialized with an empty `main` branch (README only)
- No prior code — this is the first branch

## Data Model

Create the canonical data model that all branches will use as baseline:

```typescript
// src/types/expense.ts

/** Unique expense identifier — crypto.randomUUID() */
type ExpenseId = string;

/** ISO 4217 currency code */
type CurrencyCode = 'EUR' | 'USD' | 'GBP' | 'CHF';

/** Base currency for all amounts stored in localStorage */
const BASE_CURRENCY: CurrencyCode = 'EUR';

interface Expense {
  id: ExpenseId;
  /** Amount in EUR. Stored as number (2 decimal precision enforced on input). */
  amount: number;
  description: string;
  /** Category name string — references categories list */
  category: string;
  /** ISO 8601 date string: "YYYY-MM-DD" */
  date: string;
  /** ISO 4217 currency code. Defaults to BASE_CURRENCY. Added in v4. */
  currency?: CurrencyCode;
  /** Recurrence config. Added in v4. Undefined = one-time expense. */
  recurring?: RecurringConfig;
  /** Timestamp of creation — ISO 8601 datetime */
  createdAt: string;
}

/** Added in v4 — define the interface now for forward compatibility */
interface RecurringConfig {
  frequency: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  isGenerated: boolean;
  templateId?: ExpenseId;
}

/** localStorage schema version — bump on breaking changes */
interface StorageSchema {
  version: number;
  expenses: Expense[];
}
```

### Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Amount storage | `number` (not cents integer) | Simpler for training; no real financial calculations |
| Date format | ISO 8601 `"YYYY-MM-DD"` | Native `<input type="date">` format, easy sorting |
| ID generation | `crypto.randomUUID()` | Browser-native, no dependencies |
| Categories | Hardcoded list in v1 | Food, Transport, Housing, Entertainment, Other |
| Empty state | "No expenses yet" with CTA | Consistent UX pattern |

## Step-by-Step Implementation

### Step 1: Initialize the Vite project

Create the project with Vite 7 + React 19 + TypeScript:

```bash
npm create vite@latest calcapp -- --template react-ts
cd calcapp
```

Clean up the scaffolded files: remove `src/App.css` default content, `src/assets/`, and default counter logic from `App.tsx`.

### Step 2: Install dependencies

```bash
npm install react-router@^7
npm install -D vitest@^4 @testing-library/react@^16 @testing-library/jest-dom@^6 jsdom@^26
```

### Step 3: Configure Vite + Vitest

**File:** `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',  // MUST be jsdom — NOT happy-dom (vitest-axe requires it in v5)
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
  },
})
```

**File:** `tests/setup.ts`

```typescript
import '@testing-library/jest-dom';
```

**File:** `tsconfig.json` — ensure `"compilerOptions"` includes:
- `"strict": true`
- `"jsx": "react-jsx"`

Add scripts to `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

### Step 4: Create the Expense type (TDD — write test first)

**Test file:** `tests/utils/storage.test.ts`

Write tests for the StorageService BEFORE implementing it:

- `getExpenses()` returns empty array when localStorage is empty
- `getExpenses()` returns stored expenses
- `saveExpenses()` persists to localStorage
- `getExpenses()` handles corrupt data (returns empty array)
- `getExpenses()` handles missing schema version (returns empty array)
- `getSchemaVersion()` returns current version

**Implementation file:** `src/types/expense.ts`

Define the `Expense`, `ExpenseId`, `CurrencyCode`, `BASE_CURRENCY`, and `StorageSchema` interfaces/types as shown in the Data Model section above. Only include `RecurringConfig` as a type definition (not used in v1 logic).

### Step 5: Implement StorageService (TDD — make tests pass)

**File:** `src/utils/storage.ts`

Implement localStorage helpers:

```typescript
const STORAGE_KEY = 'calcapp-data';
const SCHEMA_VERSION = 1;

export function getExpenses(): Expense[] { ... }
export function saveExpenses(expenses: Expense[]): void { ... }
export function getSchemaVersion(): number { ... }
```

Key patterns:
- Use `JSON.parse` with `try/catch` — never trust stored data
- Validate schema version on read
- Return empty array for corrupt/missing data
- Define a `StorageService`-like interface now (functions) so v3 can extract it cleanly into a formal interface

### Step 6: Build ExpenseForm component (TDD)

**Test file:** `tests/components/ExpenseForm.test.tsx`

Write tests first:
- Renders all fields: amount (number input), description (text input), category (select dropdown), date (date input)
- Validates required fields — shows error if amount/description empty
- Category dropdown contains: Food, Transport, Housing, Entertainment, Other
- Calls onSubmit with correct expense data
- Clears form after successful submit
- Date defaults to today

**Implementation file:** `src/components/ExpenseForm.tsx`

- Controlled form with `useState` for each field
- Amount input: `type="number"`, `min="0.01"`, `step="0.01"`
- Description: `type="text"`, required
- Category: `<select>` with hardcoded options
- Date: `type="date"`, defaults to `new Date().toISOString().split('T')[0]`
- On submit: create `Expense` object with `crypto.randomUUID()` for id, `new Date().toISOString()` for createdAt
- All inputs have associated `<label>` elements

### Step 7: Build ExpenseList and ExpenseItem components (TDD)

**Test file:** `tests/components/ExpenseList.test.tsx`

Write tests first:
- Renders list of expenses correctly (amount, description, category, date)
- Shows empty state message "No expenses yet. Add your first!" when list is empty
- Empty state includes a link/button to navigate to `/add`
- Displays total expenses at top
- Total is calculated correctly (sum of all amounts)
- Delete button exists on each item
- Delete triggers confirmation dialog
- After confirming delete, expense is removed

**Implementation files:**
- `src/components/ExpenseList.tsx` — renders the list, total, and empty state
- `src/components/ExpenseItem.tsx` — single expense row/card with delete button

Key patterns:
- Use `window.confirm()` for delete confirmation (simple for v1)
- Format amounts with `toFixed(2)` and EUR symbol
- Display dates in a readable format

### Step 8: Build Layout component

**File:** `src/components/Layout.tsx`

- Navigation bar with links: "Dashboard" (`/`) and "Add Expense" (`/add`)
- Uses `<Link>` from `react-router`
- Page wrapper with consistent padding/margins
- `<Outlet />` for child routes

### Step 9: Build pages

**File:** `src/pages/Dashboard.tsx`

- Loads expenses from localStorage on mount
- Renders `<ExpenseList>` with expenses
- Handles delete: removes expense, saves to localStorage
- Shows total at top

**File:** `src/pages/AddExpense.tsx`

- Renders `<ExpenseForm>`
- On submit: saves new expense to localStorage, navigates to `/` (dashboard)
- Post-action navigation: use `useNavigate()` from `react-router`

### Step 10: Set up React Router 7

**File:** `src/App.tsx`

```typescript
import { createBrowserRouter, RouterProvider } from 'react-router';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'add', element: <AddExpense /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```

**Important:** Import from `react-router` (NOT `react-router-dom` — unified in v7).

**File:** `src/main.tsx`

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './App.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### Step 11: Add minimal styles

**File:** `src/App.css`

Minimal functional styles — not polished, just usable:
- Basic layout (centered container, max-width)
- Nav bar styling
- Form layout (stacked labels + inputs)
- Table/list styling for expenses
- Empty state styling
- Responsive basics (viewport meta already in index.html from Vite)

### Step 12: Create living documentation and todos

**File:** `docs/living-doc.md`

Contents:
- App purpose: Expense Tracker training material for VibeEngineering course
- Scope: CRUD expenses with localStorage persistence
- Data model: reference canonical model from types/expense.ts
- Routes: `/` (dashboard), `/add` (add expense form)
- How to run: `npm run dev`
- How to test: `npm run test`
- Tech stack: Vite 7, React 19, TypeScript 5.7, React Router 7, Vitest 4

**File:** `todos.md`

Track implementation progress with checkboxes:
- [x] Project setup (Vite + React + TS)
- [x] Vitest configuration
- [x] Data model (Expense type)
- [x] StorageService (localStorage helpers)
- [x] ExpenseForm component
- [x] ExpenseList + ExpenseItem components
- [x] Layout + routing
- [x] Dashboard page
- [x] AddExpense page
- [x] Living documentation

### Step 13: Verify and commit

1. Run `npm run test:run` — all tests must pass
2. Run `npm run dev` — verify app works in browser
3. Run `npm run build` — verify production build succeeds
4. Git: create `v1-skeleton` branch from `main`, commit all work

## File Structure

```
calcapp/
├── public/
├── src/
│   ├── components/
│   │   ├── ExpenseForm.tsx          # Add expense form
│   │   ├── ExpenseList.tsx          # Table/card list of expenses
│   │   ├── ExpenseItem.tsx          # Single expense row/card
│   │   └── Layout.tsx               # Nav + page wrapper
│   ├── types/
│   │   └── expense.ts               # Expense interface (canonical model)
│   ├── utils/
│   │   └── storage.ts               # localStorage helpers (StorageService)
│   ├── pages/
│   │   ├── Dashboard.tsx            # Main page with expense list
│   │   └── AddExpense.tsx           # Add expense page
│   ├── App.tsx                      # Router setup
│   ├── main.tsx                     # Entry point
│   └── App.css                      # Minimal functional styles
├── tests/
│   ├── setup.ts                     # Test setup (jest-dom)
│   ├── components/
│   │   ├── ExpenseForm.test.tsx
│   │   └── ExpenseList.test.tsx
│   └── utils/
│       └── storage.test.ts
├── docs/
│   └── living-doc.md                # Living documentation
├── todos.md                         # Traceable todo list
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Dependencies

```json
{
  "dependencies": {
    "react": "^19",
    "react-dom": "^19",
    "react-router": "^7"
  },
  "devDependencies": {
    "typescript": "^5.7",
    "vite": "^7",
    "@vitejs/plugin-react": "^4",
    "vitest": "^4",
    "@testing-library/react": "^16",
    "@testing-library/jest-dom": "^6",
    "jsdom": "^26"
  }
}
```

## Tests

| Test File | What It Validates |
|-----------|-------------------|
| `tests/utils/storage.test.ts` | localStorage read/write, corrupt data handling, schema version |
| `tests/components/ExpenseForm.test.tsx` | Form rendering, validation, submission, field defaults |
| `tests/components/ExpenseList.test.tsx` | List rendering, empty state, total calculation, delete flow |

### TDD Workflow

For each component/utility:
1. Write the test file first
2. Run `npm run test` — tests should fail (red)
3. Implement the minimum code to make tests pass (green)
4. Refactor if needed, keeping tests green

## Acceptance Criteria

- [x] `npm run dev` starts the app on localhost
- [x] User can add an expense with all fields (amount, description, category, date)
- [x] Expenses persist across page reloads (localStorage)
- [x] User can delete an expense (with confirmation dialog)
- [x] Total is calculated correctly
- [x] Empty state shown when no expenses exist
- [x] Navigation works between dashboard (`/`) and add page (`/add`)
- [x] All tests pass with `npm run test`
- [x] `todos.md` tracks completed and remaining work
- [x] `docs/living-doc.md` documents the app

## Verification

```bash
# 1. Tests pass
npm run test:run

# 2. App starts
npm run dev
# → Open http://localhost:5173, verify:
#   - Empty state shows "No expenses yet"
#   - Navigate to /add, fill form, submit
#   - Expense appears on dashboard with correct data
#   - Total shows correct amount
#   - Delete expense (confirm dialog), expense removed
#   - Refresh page — expenses persist

# 3. Build succeeds
npm run build
```
