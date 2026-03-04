---
title: "CalcApp Expense Tracker - Training Material (5 Branches)"
type: feat
date: 2026-03-04
deadline: 2026-03-06
deepened: 2026-03-04
course: "VibeEngineering: The Future of Software Development with Generative AI"
tech_stack: Vite + React + TypeScript
trainers: Nicolas Guelfi, Tiago Sousa
---

# CalcApp Expense Tracker - Training Material

## Enhancement Summary

**Deepened on:** 2026-03-04
**Sections enhanced:** 5 branches + implementation plan
**Research agents used:** framework-docs-researcher, architecture-strategist, performance-oracle, spec-flow-analyzer, best-practices-researcher, Context7 (Vitest, React Router, Recharts, Playwright, Vite)

### Key Improvements

1. **Updated all dependency versions** — Vite 5→7, Vitest 1→4, React Router 6→7 (single `react-router` package), Recharts 2→3, ESLint 8→9 (flat config), Playwright 1.58+
2. **Defined canonical Expense data model** — resolves ambiguity on ID format, amount storage, currency fields, date format, recurring expense structure
3. **Replaced exchangerate.host with Frankfurter API** — exchangerate.host now requires API key; Frankfurter (https://api.frankfurter.dev) is free with no key
4. **Replaced "cron-like scheduling" with template-based recurring generation** — client-side cron is inappropriate; generate from templates on app load
5. **Split state/dispatch into separate contexts** — React official recommendation to prevent unnecessary re-renders
6. **Replaced react-window with pagination** — more educational for training, simpler to understand
7. **Addressed 17 spec gaps** — category deletion policy, base currency, data migration, filter composition, empty states, CSV format, etc.

### New Considerations Discovered

- jsdom is REQUIRED for vitest-axe (happy-dom incompatible)
- v2 scope (5 FRs + docs + accessibility + responsive) may be too large for one session — consider trimming
- v4 features should be committed atomically (one feature per commit for teachable git history)
- Lighthouse target should be 90-95 (not 100) — 100 is unrealistic for SPAs
- Provider tree ordering matters: ThemeProvider (outer) → CurrencyProvider → BudgetProvider → ExpenseProvider (inner)

---

## Overview

Create a progressive **Expense Tracker** application ("CalcApp") in **5 sequential git branches**, each representing a distinct teaching milestone in the VibeEngineering training course. The app uses **Vite + React + TypeScript** and evolves from a minimal skeleton to a production-ready application.

Students will use these branches as reference points during Sessions 2, 3, and 4. Trainers can checkout any branch to demonstrate the expected state of the app at each stage.

## Canonical Data Model

> **All branches must use this data model as baseline. Each branch extends it.**

```typescript
// src/types/expense.ts (v1 — extended in later branches)

/** Unique expense identifier — crypto.randomUUID() */
type ExpenseId = string;

/** ISO 4217 currency code */
type CurrencyCode = 'EUR' | 'USD' | 'GBP' | 'CHF';

/** Base currency for all amounts stored in localStorage */
const BASE_CURRENCY: CurrencyCode = 'EUR';

interface Expense {
  id: ExpenseId;
  /** Amount in the currency specified by `currency`. Stored as number (2 decimal precision enforced on input). */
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

/** Added in v4 */
interface RecurringConfig {
  frequency: 'weekly' | 'monthly' | 'yearly';
  /** ISO 8601 date when recurrence starts */
  startDate: string;
  /** ISO 8601 date when recurrence ends. Undefined = no end. */
  endDate?: string;
  /** Whether this expense is a generated instance (true) or the template (false) */
  isGenerated: boolean;
  /** ID of the template expense that generated this one */
  templateId?: ExpenseId;
}

/** localStorage schema version — bump on breaking changes */
interface StorageSchema {
  version: number;
  expenses: Expense[];
  categories: string[];       // Added in v2
  budgets: BudgetLimit[];     // Added in v4
  theme: 'light' | 'dark';   // Added in v4
  baseCurrency: CurrencyCode; // Added in v4
}
```

### Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Amount storage | `number` (not cents integer) | Simpler for training; no real financial calculations |
| Date format | ISO 8601 string `"YYYY-MM-DD"` | Native `<input type="date">` format, easy sorting |
| ID generation | `crypto.randomUUID()` | Browser-native, no dependencies |
| Currency field | Optional in v1-v3, required in v4+ | Progressive enhancement |
| Category deletion | **Reassign to "Other"** | Existing expenses get category "Other" when their category is deleted |
| Base/home currency | EUR | Luxembourg-based training |
| Empty state | Show illustration + "No expenses yet. Add your first!" with CTA button | Consistent across list, charts, budget pages |

---

## Branch Strategy

```
main (empty / README only)
  └── v1-skeleton          (Session 2 - Iteration 1)
       └── v2-requirements  (Session 3 - Requirements Practice)
            └── v3-architecture  (Session 4 - Iteration 2)
                 └── v4-features     (Session 4 - Iteration 3)
                      └── v5-production   (Session 4 - Iteration 4)
```

Each branch builds on the previous one. Students and trainers can `git diff v1-skeleton..v2-requirements` to see exactly what changed.

---

## Branch v1-skeleton (Session 2 - Iteration 1)

**Course context:** Mastering the Cursor tool. Students learn planning, TDD/BDD, and build the application skeleton.

**Teaching goals demonstrated:**
- Deriving requirements into an iterative plan
- Atomic and traceable todos
- Implementation of tests and scenarios (TDD/BDD)
- Application skeleton (routing, data, minimal UI)
- AI-assisted code review
- Living documentation

### Features

| Feature | Description |
|---------|-------------|
| Add expense | Form with: amount (number), description (text), category (dropdown), date (date picker) |
| View expenses | List/table showing all expenses with amount, description, category, date |
| Delete expense | Remove an expense from the list (with confirmation dialog) |
| Categories | Hardcoded: Food, Transport, Housing, Entertainment, Other |
| Persistence | localStorage for data storage |
| Routing | `/` (dashboard with expense list) and `/add` (add expense form) |
| Total | Display total expenses at top of dashboard |
| Empty state | "No expenses yet" illustration when list is empty |

### Technical Implementation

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

### Dependencies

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

### Research Insights

**React Router v7 — single package:**
- Import from `react-router` (NOT `react-router-dom` — unified in v7)
- Use `createBrowserRouter` + `RouterProvider` pattern
- Type-safe routes available out of the box
- 15% smaller bundle than v6

**Vitest v4 — configuration:**
```typescript
// vite.config.ts (unified — no separate vitest.config.ts needed in Vitest 4)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // MUST be jsdom, NOT happy-dom (vitest-axe requires it in v5)
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
  },
})
```

**localStorage — StorageService pattern:**
- Define a `StorageService` interface now (v1) so v3 can extract it cleanly
- Validate data on read (handle corrupt/missing data gracefully)
- Use `JSON.parse` with try/catch — never trust stored data

**Post-action navigation:**
- After adding expense → navigate to `/` (dashboard) with success feedback
- After deleting → stay on dashboard, show brief confirmation

### Tests (TDD/BDD)

- `ExpenseForm`: renders all fields, validates required fields, submits correctly, navigates after submit
- `ExpenseList`: renders expenses, shows empty state message, displays total
- `storage.ts`: saves to localStorage, loads from localStorage, handles empty/corrupt data, handles missing schema version
- Basic routing: navigates between pages

### Living Documentation (`docs/living-doc.md`)

- App purpose and scope
- Data model description (reference canonical model)
- Route documentation
- How to run and test

### Acceptance Criteria

- [ ] `npm run dev` starts the app on localhost
- [ ] User can add an expense with all fields
- [ ] Expenses persist across page reloads (localStorage)
- [ ] User can delete an expense (with confirmation)
- [ ] Total is calculated correctly
- [ ] Empty state shown when no expenses
- [ ] Navigation works between dashboard and add page
- [ ] All tests pass with `npm run test`
- [ ] `todos.md` tracks completed and remaining work

---

## Branch v2-requirements (Session 3 - Requirements Practice)

**Course context:** Methodology and requirements in SE. Students practice writing FRs, NFRs, and V&V requirements on CalcApp.

**Teaching goals demonstrated:**
- Requirements elicitation methods
- Functional requirements with acceptance criteria and traceability
- Non-functional requirements (performance, security, accessibility)
- Verification and validation requirements (test definitions)

### What Changes from v1

This branch adds **requirements documentation** and **code changes driven by those requirements**:

#### New Documentation Files

```
docs/
├── requirements/
│   ├── functional-requirements.md     # FR catalog with IDs (FR-001, FR-002, etc.)
│   ├── non-functional-requirements.md # NFR catalog (NFR-001, NFR-002, etc.)
│   ├── acceptance-criteria.md         # Measurable criteria per FR
│   └── verification-validation.md     # Test plan and traceability matrix
├── living-doc.md                      # Updated
```

#### Functional Requirements Added (code changes)

| ID | Requirement | Implementation |
|----|------------|----------------|
| FR-001 | Edit existing expense | Edit button on each expense, pre-filled form, save changes |
| FR-002 | Category management | Add/remove custom categories (deletion reassigns to "Other") |
| FR-003 | Expense sorting | Sort by date, amount, category (ascending/descending) |
| FR-004 | Search/filter expenses | Text search across description field |
| FR-005 | Monthly summary | Show total per month in a collapsible section |

#### Non-Functional Requirements Documented + Addressed

| ID | Requirement | Implementation |
|----|------------|----------------|
| NFR-001 | Form validation feedback < 100ms | Client-side validation with inline error messages |
| NFR-002 | Accessible form labels | All inputs have associated `<label>` elements, ARIA attributes |
| NFR-003 | Keyboard navigable | Tab order, Enter to submit, Escape to cancel |
| NFR-004 | Responsive layout | Works on mobile (320px) to desktop (1920px) |

#### Verification & Validation

- New test files mapping to the traceability matrix
- Each FR has at least one corresponding test
- NFRs have measurable validation criteria documented

### Research Insights

**Scope warning (architecture strategist):**
> v2 packs 5 FRs + requirements docs + accessibility + responsive — this may be too large for one session. Consider deferring FR-005 (monthly summary) to v4 if time is tight. The trainer should have a "cut line" ready.

**Category deletion policy:**
- When a category is deleted, all expenses with that category are reassigned to "Other"
- Show confirmation dialog: "X expenses will be moved to 'Other'. Continue?"
- "Other" category cannot be deleted

**Filter composition:**
- Search (FR-004) and sort (FR-003) compose together: search filters first, then sort applies to results
- URL query params NOT needed for v2 (keep it simple — stateful in component)

### Updated File Structure (additions in bold)

```
src/
├── components/
│   ├── ExpenseForm.tsx              # Updated: edit mode support
│   ├── ExpenseList.tsx              # Updated: sort + filter controls
│   ├── ExpenseItem.tsx              # Updated: edit button
│   ├── CategoryManager.tsx          # NEW: manage custom categories
│   ├── SearchBar.tsx                # NEW: text search
│   ├── MonthlySummary.tsx           # NEW: monthly totals
│   └── Layout.tsx
tests/
├── components/
│   ├── ExpenseForm.test.tsx         # Updated: edit mode tests
│   ├── ExpenseList.test.tsx         # Updated: sort/filter tests
│   ├── CategoryManager.test.tsx     # NEW
│   ├── SearchBar.test.tsx           # NEW
│   └── MonthlySummary.test.tsx      # NEW
├── acceptance/
│   ├── fr-001-edit-expense.test.tsx # NEW: acceptance test per FR
│   ├── fr-002-categories.test.tsx   # NEW
│   ├── fr-003-sorting.test.tsx      # NEW
│   ├── fr-004-search.test.tsx       # NEW
│   └── fr-005-monthly.test.tsx      # NEW
```

### Acceptance Criteria

- [ ] `docs/requirements/` contains FR, NFR, acceptance criteria, and V&V docs
- [ ] Each FR has a unique ID and maps to acceptance tests
- [ ] Edit expense works (pre-fills form, saves changes)
- [ ] Custom categories can be added and removed
- [ ] Deleting a category reassigns its expenses to "Other"
- [ ] Expenses can be sorted by date, amount, category
- [ ] Search filters expenses by description
- [ ] Monthly summary shows correct totals
- [ ] All form inputs have proper labels and ARIA attributes
- [ ] App is navigable by keyboard
- [ ] Responsive layout works on mobile and desktop
- [ ] All tests pass

---

## Branch v3-architecture (Session 4 - Iteration 2: Structure & Architecture)

**Course context:** Iterative and incremental improvement. Critical analysis, refactoring, robust patterns.

**Teaching goals demonstrated:**
- Critical analysis of existing code
- Identifying areas for improvement
- Refactoring initial code
- Implementation of robust patterns
- Improvement of project organization

### What Changes from v2

Major **refactoring** with no new user-facing features — the app works the same but the code is significantly better organized.

#### Architecture Changes

| Change | Before (v2) | After (v3) |
|--------|-------------|-------------|
| State management | useState scattered across components | useReducer + **split** Context (separate state/dispatch) |
| Data types | Basic interfaces | Discriminated unions, branded types for currency amounts |
| Project structure | Flat components/ folder | Feature-based folders (expenses/, categories/, shared/) |
| Custom hooks | None | useExpenses, useCategories, useLocalStorage, useSearch |
| Error handling | None | Error boundaries + fallback UI |
| Constants | Hardcoded strings | Centralized constants file |
| Storage | Direct localStorage calls | StorageService interface (injectable) |

### Research Insights

**Split state/dispatch contexts (React official recommendation):**
```typescript
// src/features/expenses/context/ExpenseContext.tsx
const ExpenseStateContext = createContext<ExpenseState | null>(null);
const ExpenseDispatchContext = createContext<Dispatch<ExpenseAction> | null>(null);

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

**Feature-based folder structure (Robin Wieruch's 5-step progression):**
- Group by feature, not by type
- Each feature has its own components/, hooks/, context/, types/
- Barrel exports (`index.ts`) define the public API of each feature
- Move `search/` into `shared/` (it's used across features, not a standalone feature)

**Git strategy for refactoring (architecture strategist):**
> Separate file moves and content changes into different commits. First commit: move files to new structure (no code changes). Second commit: extract hooks/context/etc. This makes the diff teachable.

**StorageService interface:**
```typescript
// src/shared/services/StorageService.ts
interface StorageService {
  getExpenses(): Expense[];
  saveExpenses(expenses: Expense[]): void;
  getCategories(): string[];
  saveCategories(categories: string[]): void;
  getSchemaVersion(): number;
}

// Concrete implementation: LocalStorageService
// This interface enables future migration (e.g., IndexedDB) without changing consumers
```

#### New Project Structure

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
│   │   └── index.ts                   # Public API barrel export
│   ├── categories/
│   │   ├── components/
│   │   │   └── CategoryManager.tsx
│   │   ├── hooks/
│   │   │   └── useCategories.ts
│   │   └── index.ts
├── shared/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── SearchBar.tsx              # Moved from features (cross-cutting)
│   │   ├── ErrorBoundary.tsx          # NEW
│   │   └── FallbackUI.tsx             # NEW
│   ├── hooks/
│   │   ├── useLocalStorage.ts         # NEW: generic localStorage hook
│   │   └── useSearch.ts               # Moved from features
│   ├── services/
│   │   ├── StorageService.ts          # NEW: interface
│   │   └── LocalStorageService.ts     # NEW: implementation
│   ├── constants/
│   │   └── index.ts                   # NEW: app constants
│   └── types/
│       └── index.ts                   # NEW: shared types
├── pages/
│   ├── Dashboard.tsx
│   └── AddExpense.tsx
├── App.tsx
└── main.tsx
```

#### State Management: ExpenseContext + Reducer

```typescript
// src/features/expenses/context/expenseReducer.ts
type ExpenseAction =
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'EDIT_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_EXPENSES'; payload: Expense[] };
```

### Acceptance Criteria

- [ ] All existing features work identically (no regressions)
- [ ] Feature-based folder structure is in place
- [ ] State managed via useReducer + split Context (separate state/dispatch)
- [ ] Custom hooks extracted: useExpenses, useCategories, useLocalStorage, useSearch
- [ ] StorageService interface with LocalStorageService implementation
- [ ] Error boundaries catch and display errors gracefully
- [ ] No prop drilling — context provides state
- [ ] All existing tests pass (updated for new structure)
- [ ] Barrel exports for each feature module
- [ ] TypeScript strict mode enabled with no `any` types
- [ ] Refactoring done in at least 2 commits: file moves first, then code changes

---

## Branch v4-features (Session 4 - Iteration 3: Advanced Features)

**Course context:** Adding complex features, API integration, advanced state management.

**Teaching goals demonstrated:**
- Adding new complex features
- Integration of APIs or external services
- Advanced state management

### What Changes from v3

New **user-facing features** leveraging the clean architecture from v3.

#### New Features

| Feature | Description | Technical Notes |
|---------|-------------|-----------------|
| Spending charts | Pie chart by category, bar chart monthly trends | Uses Recharts 3 library |
| Date range filter | Select start/end date to filter expenses | Date picker component |
| Budget limits | Set monthly budget per category, visual alerts when approaching/exceeding | New BudgetContext (split state/dispatch) |
| Currency conversion | Multi-currency support with live exchange rates | Frankfurter API (free, no key) |
| Dark/Light theme | Toggle between themes, persisted preference | CSS variables + ThemeContext |
| Recurring expenses | Mark expense as recurring (weekly/monthly/yearly) | Template-based generation on app load |

#### Research Insights

**Frankfurter API (replaces exchangerate.host):**
```typescript
// src/features/currency/services/exchangeRateService.ts
// exchangerate.host now REQUIRES an API key — use Frankfurter instead
const API_URL = 'https://api.frankfurter.dev/v1/latest';

// Fetch: GET https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF
// Cache rates in localStorage with 1-hour TTL
// Fallback to last cached rates if API unavailable
// Store the exchange rate used per expense (for audit trail)
```

**Recurring expenses — template-based (NOT cron):**
```typescript
// On app load:
// 1. Find all template expenses (recurring.isGenerated === false)
// 2. Calculate which instances should exist based on frequency + startDate + endDate
// 3. Generate missing instances (set isGenerated: true, templateId: template.id)
// 4. Save generated instances to storage

// User can:
// - Create a recurring template (sets frequency, startDate, optional endDate)
// - Edit the template (future instances regenerated)
// - Delete the template (confirmation: "Delete future occurrences too?")
// - Edit a single generated instance (detaches from template)
```

**Provider tree ordering (performance oracle):**
```tsx
// src/App.tsx — order matters for re-render isolation
<ThemeProvider>        {/* Outermost — rarely changes */}
  <CurrencyProvider>   {/* Changes on currency switch */}
    <BudgetProvider>    {/* Changes on budget edit */}
      <ExpenseProvider> {/* Changes most frequently */}
        <RouterProvider router={router} />
      </ExpenseProvider>
    </BudgetProvider>
  </CurrencyProvider>
</ThemeProvider>
```

**Recharts 3.x — key changes:**
- Major internal rewrite (removed react-smooth, recharts-scale deps)
- Import patterns same as v2 but check migration guide
- Always aggregate data before passing to Recharts (useMemo):

```typescript
// GOOD: Pre-aggregate with useMemo
const chartData = useMemo(() =>
  Object.entries(
    expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value })),
  [expenses]
);

// BAD: Let Recharts process raw expense array
```

**Budget alerts:**
- 80% threshold → yellow warning bar + icon
- 100% exceeded → red alert bar + icon
- Budget period = calendar month (1st to last day)
- Budget stored per category per month: `{ categoryId, month: "YYYY-MM", limit: number }`

**Exchange rate per expense:**
- Store the rate used at time of entry: `{ amount: 50, currency: 'USD', exchangeRate: 0.92 }`
- Display can convert to base currency using stored rate (historical accuracy)
- Rate staleness: show "Rates updated X ago" in UI; auto-refresh if > 1 hour old

**Commit strategy (architecture strategist):**
> v4 packs 6 features — commit each atomically (one feature per commit) for a teachable git history. Students can `git log --oneline` to see the progression.

#### New File Structure (additions)

```
src/
├── features/
│   ├── charts/
│   │   ├── components/
│   │   │   ├── CategoryPieChart.tsx
│   │   │   └── MonthlyBarChart.tsx
│   │   └── index.ts
│   ├── budget/
│   │   ├── components/
│   │   │   ├── BudgetSettings.tsx
│   │   │   ├── BudgetAlert.tsx
│   │   │   └── BudgetProgressBar.tsx
│   │   ├── context/
│   │   │   ├── BudgetContext.tsx       # Split state/dispatch
│   │   │   └── budgetReducer.ts
│   │   ├── hooks/
│   │   │   └── useBudget.ts
│   │   └── index.ts
│   ├── currency/
│   │   ├── components/
│   │   │   └── CurrencySelector.tsx
│   │   ├── services/
│   │   │   └── exchangeRateService.ts  # Frankfurter API
│   │   ├── hooks/
│   │   │   └── useCurrency.ts
│   │   ├── context/
│   │   │   └── CurrencyContext.tsx      # Split state/dispatch
│   │   └── index.ts
│   └── theme/
│       ├── components/
│       │   └── ThemeToggle.tsx
│       ├── context/
│       │   └── ThemeContext.tsx
│       └── index.ts
├── pages/
│   ├── Dashboard.tsx                # Updated: charts + budget alerts
│   ├── AddExpense.tsx               # Updated: currency selector + recurring toggle
│   ├── BudgetPage.tsx               # NEW: budget settings
│   └── ChartsPage.tsx               # NEW: detailed charts view
```

#### New Dependencies

```json
{
  "dependencies": {
    "recharts": "^3"
  }
}
```

#### New Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Dashboard | Expense list + mini charts + budget alerts |
| `/add` | AddExpense | Add/edit expense with currency + recurring |
| `/budget` | BudgetPage | Set budgets per category |
| `/charts` | ChartsPage | Full charts view (code-split with React.lazy) |

### Acceptance Criteria

- [ ] Pie chart shows spending breakdown by category
- [ ] Bar chart shows monthly spending trends
- [ ] Chart data is pre-aggregated with useMemo (not computed in Recharts)
- [ ] Date range filter works correctly
- [ ] Budget limits can be set per category per month
- [ ] Visual alert (yellow) when budget is 80%+ used
- [ ] Red alert when budget is exceeded
- [ ] Currency can be selected (EUR, USD, GBP, CHF)
- [ ] Exchange rates fetched from Frankfurter API and cached (1h TTL)
- [ ] Exchange rate stored per expense at time of entry
- [ ] App works offline with cached rates (graceful degradation)
- [ ] Dark/light theme toggles and persists preference
- [ ] Recurring expenses generate instances on app load
- [ ] Each feature committed atomically (one per commit)
- [ ] All new features have tests
- [ ] Existing tests still pass

---

## Branch v5-production (Session 4 - Iteration 4: Quality & Production)

**Course context:** Quality and production readiness. Automated testing, performance, documentation, deployment.

**Teaching goals demonstrated:**
- Automated testing and validation
- Performance optimization
- Technical documentation
- Deployment preparation

### What Changes from v4

No new features — focus entirely on **quality, testing, performance, and production readiness**.

#### Testing Strategy

| Test Type | Tool | Coverage |
|-----------|------|----------|
| Unit tests | Vitest 4 | All hooks, reducers, services, utility functions |
| Component tests | Vitest 4 + Testing Library | All components with user interaction scenarios |
| Integration tests | Vitest 4 + Testing Library | Feature workflows (add expense → list → chart) |
| E2E tests | Playwright 1.58+ | Critical user journeys |
| Accessibility tests | vitest-axe (requires jsdom) | All pages pass automated a11y checks |

#### E2E Test Scenarios (Playwright)

```
tests/e2e/
├── add-expense.spec.ts          # Full add expense workflow
├── edit-expense.spec.ts         # Edit existing expense
├── budget-alerts.spec.ts        # Budget limit triggers alert
├── theme-toggle.spec.ts         # Theme persists across reload
├── currency-switch.spec.ts      # Currency conversion works
└── navigation.spec.ts           # All routes accessible
```

#### Research Insights

**Playwright configuration (v1.58+):**
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
// Note: Playwright component testing is still experimental — avoid. Use Vitest for component tests.
```

**Performance optimizations (performance oracle):**

| Optimization | Implementation |
|-------------|----------------|
| Code splitting | `React.lazy` + `Suspense` ONLY for ChartsPage (Recharts ~150KB) |
| Memoization | `React.memo` on ExpenseItem, `useMemo` for totals/filtered lists/chart data |
| Debounced storage | Debounce localStorage writes (300ms) to prevent thrashing |
| Bundle analysis | `vite-plugin-visualizer` for bundle inspection |
| Pagination | Paginate expense list (20 per page) instead of virtualization |

**Debounced localStorage writes:**
```typescript
// src/shared/hooks/useDebouncedStorage.ts
function useDebouncedStorage<T>(key: string, value: T, delay = 300) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      localStorage.setItem(key, JSON.stringify(value));
    }, delay);
    return () => clearTimeout(timeoutRef.current);
  }, [key, value, delay]);
}
// Note: localStorage is fine up to ~5000 items. Debouncing prevents write thrashing, not capacity issues.
```

**Pagination hook:**
```typescript
// src/shared/hooks/usePagination.ts
function usePagination<T>(items: T[], pageSize = 20) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const paginatedItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  );
  return { items: paginatedItems, page, totalPages, setPage };
}
```

**Lighthouse target:**
- Aim for **90-95** (not 100) — 100 is unrealistic for SPAs
- Focus on: Performance 90+, Accessibility 95+, Best Practices 95+

**vitest-axe for accessibility:**
```typescript
// tests/setup.ts
import 'vitest-axe/extend-expect';

// tests/accessibility/pages.test.tsx
import { axe, toHaveNoViolations } from 'vitest-axe';

test('Dashboard has no accessibility violations', async () => {
  const { container } = render(<Dashboard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
// IMPORTANT: vitest-axe requires jsdom environment (NOT happy-dom)
```

#### Accessibility Fixes

- All interactive elements have visible focus indicators
- Color contrast meets WCAG AA (4.5:1 ratio)
- Screen reader announcements for dynamic content (expense added/deleted)
- Skip navigation link
- `aria-live` regions for alerts and totals

#### PWA Support

```
public/
├── manifest.json               # App manifest
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
```

Use `vite-plugin-pwa` v1.1.0 (generates service worker automatically).

#### CSV Export

```typescript
// CSV format: id,date,description,category,amount,currency
// Header row included
// Filename: calcapp-expenses-YYYY-MM-DD.csv
// Respects current filters (search, date range, category)
// Uses Blob + URL.createObjectURL for download (no server needed)
```

#### CI/CD Configuration

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run test -- --coverage
      - run: npm run build
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
```

#### Technical Documentation

```
docs/
├── requirements/                    # From v2
├── architecture.md                  # Architecture overview with diagrams
├── deployment.md                    # How to deploy
├── testing-strategy.md              # Test plan and coverage goals
├── api-integration.md               # Frankfurter API docs
└── living-doc.md                    # Updated final version
README.md                           # Complete project README
```

#### New Dependencies

```json
{
  "devDependencies": {
    "@playwright/test": "^1.58",
    "vitest-axe": "^1",
    "vite-plugin-pwa": "^1.1",
    "vite-plugin-visualizer": "^0.9",
    "eslint": "^9",
    "prettier": "^3"
  }
}
```

**ESLint 9 — flat config:**
```javascript
// eslint.config.js (NOT .eslintrc — ESLint 9 uses flat config)
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  }
);
```

### Acceptance Criteria

- [ ] Test coverage > 80% (unit + component)
- [ ] All E2E tests pass
- [ ] Lighthouse score: Performance 90+, Accessibility 95+, Best Practices 95+
- [ ] No accessibility violations (vitest-axe scan on all pages)
- [ ] ChartsPage is code-split (React.lazy)
- [ ] Expense list paginated (20/page)
- [ ] localStorage writes debounced (300ms)
- [ ] PWA installable on mobile/desktop
- [ ] CSV export works with filtered and unfiltered data
- [ ] CI pipeline runs lint, tests, build, and E2E on push
- [ ] Architecture documentation with component diagram
- [ ] README with setup, development, and deployment instructions
- [ ] `npm run build` produces optimized production build with no warnings
- [ ] ESLint 9 flat config with no violations

---

## Implementation Plan

### Phase 1: Project Setup + v1 (Est: ~3-4 hours)

1. Initialize Vite 7 + React 19 + TS project (`npm create vite@latest`)
2. Configure Vitest 4 in `vite.config.ts` (jsdom environment)
3. Set up React Router 7 (`react-router` — single package)
4. Implement canonical data model (`Expense` type from data model section)
5. Implement StorageService interface + LocalStorageService with tests (TDD)
6. Build ExpenseForm component with tests
7. Build ExpenseList + ExpenseItem with tests (include empty state)
8. Build Layout + routing
9. Create `todos.md` and `docs/living-doc.md`
10. Git: init repo, commit on `main`, create and commit on `v1-skeleton`

### Phase 2: v2 Requirements (Est: ~3-4 hours)

1. Create branch `v2-requirements` from `v1-skeleton`
2. Write FR documentation (FR-001 through FR-005)
3. Write NFR documentation (NFR-001 through NFR-004)
4. Write acceptance criteria and V&V traceability matrix
5. Implement FR-001: Edit expense
6. Implement FR-002: Category management (with "reassign to Other" deletion policy)
7. Implement FR-003: Sorting
8. Implement FR-004: Search/filter (composes with sorting)
9. Implement FR-005: Monthly summary
10. Add acceptance tests per FR
11. Fix accessibility (labels, ARIA, keyboard nav)
12. Add responsive CSS

### Phase 3: v3 Architecture (Est: ~2-3 hours)

1. Create branch `v3-architecture` from `v2-requirements`
2. **Commit 1:** Restructure to feature-based folders (file moves only, no code changes)
3. **Commit 2:** Extract ExpenseContext + reducer with split state/dispatch
4. Extract custom hooks (useExpenses, useCategories, useLocalStorage, useSearch)
5. Extract StorageService interface + LocalStorageService
6. Add ErrorBoundary + FallbackUI
7. Add barrel exports
8. Enable strict TypeScript
9. Update all tests for new structure
10. Verify no regressions

### Phase 4: v4 Features (Est: ~4-5 hours)

Commit each feature atomically:

1. Create branch `v4-features` from `v3-architecture`
2. **Commit:** Add ThemeContext + toggle (outermost provider)
3. **Commit:** Add CurrencyContext + Frankfurter API service + CurrencySelector
4. **Commit:** Add BudgetContext + BudgetSettings + BudgetAlert + BudgetProgressBar
5. **Commit:** Add Recharts 3: CategoryPieChart + MonthlyBarChart + ChartsPage
6. **Commit:** Add date range filter
7. **Commit:** Add recurring expenses (template-based generation)
8. Add new routes (/budget, /charts)
9. Set up provider tree (Theme → Currency → Budget → Expense)
10. Write tests for all new features

### Phase 5: v5 Production (Est: ~3-4 hours)

1. Create branch `v5-production` from `v4-features`
2. Add E2E tests with Playwright 1.58+
3. Add vitest-axe accessibility tests (jsdom required)
4. Implement code splitting (React.lazy for ChartsPage only)
5. Add pagination hook + paginate expense list (20/page)
6. Add debounced localStorage writes (300ms)
7. Add memoization (React.memo on ExpenseItem, useMemo for computed values)
8. Configure PWA (vite-plugin-pwa 1.1.0)
9. Implement CSV export (Blob + URL.createObjectURL)
10. Set up ESLint 9 (flat config) + Prettier
11. Create GitHub Actions CI/CD
12. Write architecture docs + deployment guide + README
13. Final Lighthouse audit (target: 90+ Performance, 95+ A11y)

### Phase 6: Git Cleanup + Tagging

1. Tag each branch: `v1.0`, `v2.0`, `v3.0`, `v4.0`, `v5.0`
2. Verify `git diff` between consecutive branches shows clean, teachable diffs
3. Write branch guide (which branch to checkout for which session)
4. Push to remote repository

---

## Versioning Summary

| Branch | Tag | Session | Focus | Key Diff from Previous |
|--------|-----|---------|-------|----------------------|
| `v1-skeleton` | v1.0 | Session 2 | Skeleton + TDD | Initial app |
| `v2-requirements` | v2.0 | Session 3 | FR/NFR/V&V | +5 features, +requirements docs, +acceptance tests |
| `v3-architecture` | v3.0 | Session 4 Iter 2 | Refactoring | Same features, restructured code |
| `v4-features` | v4.0 | Session 4 Iter 3 | Advanced features | +charts, +budget, +currency API, +theme, +recurring |
| `v5-production` | v5.0 | Session 4 Iter 4 | Production quality | +e2e tests, +PWA, +CI/CD, +docs, +perf |

---

## References

- Course: VibeEngineering: The Future of Software Development with Generative AI
- Dates: April 9-10, 16-17, 23-24, 2026
- Tech: Vite 7, React 19, TypeScript 5.7, Vitest 4, Playwright 1.58+, Recharts 3
- API: Frankfurter (https://api.frankfurter.dev) — free, no key required
- React Router 7 — single `react-router` package
- ESLint 9 — flat config (`eslint.config.js`)
- vitest-axe — requires jsdom (NOT happy-dom)
