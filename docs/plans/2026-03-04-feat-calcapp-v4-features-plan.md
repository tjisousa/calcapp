---
title: "CalcApp v4 - Advanced Features"
type: feat
date: 2026-03-04
deadline: 2026-03-06
parent_plan: docs/plans/2026-03-04-feat-calcapp-expense-tracker-training-material-plan.md
branch: v4-features
builds_on: v3-architecture
---

# CalcApp v4 - Advanced Features

## Overview

Add 6 complex user-facing features leveraging the clean architecture from v3: spending charts (Recharts 3), budget limits with alerts, multi-currency support (Frankfurter API), dark/light theme, date range filter, and recurring expenses. Each feature is committed atomically for a teachable git history.

**Teaching goals:** Adding complex features, API integration, advanced state management.

**Course context:** Session 4 - Iteration 3. Students learn to add sophisticated features building on a solid architecture.

**Commit strategy:** Commit each feature atomically (one feature per commit) so students can `git log --oneline` to see the progression.

## Prerequisites

- Branch `v3-architecture` is complete and all tests pass
- Feature-based folder structure: `src/features/`, `src/shared/`
- State managed via `useReducer` + split Context
- Custom hooks: `useExpenses`, `useCategories`, `useLocalStorage`, `useSearch`
- `StorageService` interface with `LocalStorageService` implementation
- Error boundaries in place

## Data Model

Extend the canonical model for v4 features:

```typescript
// src/features/expenses/types/expense.ts — v4 extensions

/** Expense.currency becomes actively used (was optional placeholder) */
interface Expense {
  // ... all v1 fields ...
  currency: CurrencyCode;       // Now required (default: 'EUR')
  recurring?: RecurringConfig;  // Now actively used
}

/** Recurring expense configuration */
interface RecurringConfig {
  frequency: 'weekly' | 'monthly' | 'yearly';
  startDate: string;      // ISO 8601
  endDate?: string;        // ISO 8601, undefined = no end
  isGenerated: boolean;    // true = auto-generated instance, false = template
  templateId?: ExpenseId;  // ID of template that generated this instance
}

/** Budget limit per category per month */
interface BudgetLimit {
  category: string;
  month: string;           // "YYYY-MM"
  limit: number;           // Amount in base currency
}

/** Updated StorageSchema — v4 */
interface StorageSchema {
  version: number;         // Bump to 4
  expenses: Expense[];
  categories: string[];
  budgets: BudgetLimit[];  // NEW
  theme: 'light' | 'dark'; // NEW
  baseCurrency: CurrencyCode; // NEW
}
```

### Exchange Rate Storage

Store the rate used at time of expense entry for historical accuracy:

```typescript
interface Expense {
  // ... existing fields ...
  /** Exchange rate to base currency at time of entry. Added in v4. */
  exchangeRate?: number;
}
```

## Step-by-Step Implementation

### Step 1: Add dark/light theme (Commit 1)

This is the simplest feature and the outermost provider in the tree.

**New files:**
- `src/features/theme/context/ThemeContext.tsx`
- `src/features/theme/components/ThemeToggle.tsx`
- `src/features/theme/index.ts`

**Test file:** `tests/features/theme/ThemeToggle.test.tsx`

Tests:
- Toggle switches between light and dark
- Theme persists across page reload (localStorage)
- CSS class applied to document root (`data-theme="dark"` or `data-theme="light"`)

**Implementation:**

1. **`src/features/theme/context/ThemeContext.tsx`**:
   - `ThemeProvider` wraps app, provides `theme` state and `toggleTheme` function
   - Reads initial theme from localStorage (default: 'light')
   - Applies `data-theme` attribute to `<html>` element
   - Split context pattern (state + dispatch separate)

2. **`src/features/theme/components/ThemeToggle.tsx`**:
   - Button/toggle with sun/moon icon (text-based for simplicity)
   - Uses `useTheme()` hook to read state and dispatch toggle
   - Accessible: `aria-label="Toggle dark mode"`, `role="switch"`, `aria-checked`

3. **`src/App.css`** — add CSS custom properties:
   ```css
   :root, [data-theme="light"] {
     --bg-primary: #ffffff;
     --bg-secondary: #f5f5f5;
     --text-primary: #1a1a1a;
     --text-secondary: #666666;
     --border: #e0e0e0;
     --accent: #3b82f6;
     --danger: #ef4444;
     --warning: #f59e0b;
     --success: #22c55e;
   }
   [data-theme="dark"] {
     --bg-primary: #1a1a1a;
     --bg-secondary: #2d2d2d;
     --text-primary: #f5f5f5;
     --text-secondary: #a0a0a0;
     --border: #404040;
     --accent: #60a5fa;
     --danger: #f87171;
     --warning: #fbbf24;
     --success: #4ade80;
   }
   ```
   Update all existing styles to use CSS variables.

4. **`src/shared/components/Layout.tsx`** — add `<ThemeToggle />` to nav bar

5. **`src/App.tsx`** — wrap with `<ThemeProvider>` (outermost)

**Commit:** "feat: add dark/light theme toggle with persistence"

### Step 2: Add currency support (Commit 2)

**New files:**
- `src/features/currency/context/CurrencyContext.tsx`
- `src/features/currency/services/exchangeRateService.ts`
- `src/features/currency/components/CurrencySelector.tsx`
- `src/features/currency/hooks/useCurrency.ts`
- `src/features/currency/index.ts`

**Test files:**
- `tests/features/currency/exchangeRateService.test.ts`
- `tests/features/currency/CurrencySelector.test.tsx`

Tests:
- `exchangeRateService` fetches rates from Frankfurter API
- Rates are cached in localStorage with 1-hour TTL
- Falls back to cached rates if API unavailable
- `CurrencySelector` displays supported currencies
- Selecting a currency updates the context
- Rate staleness indicator shows "Rates updated X ago"

**Implementation:**

1. **`src/features/currency/services/exchangeRateService.ts`**:
   ```typescript
   const API_URL = 'https://api.frankfurter.dev/v1/latest';
   const CACHE_TTL = 60 * 60 * 1000; // 1 hour

   interface ExchangeRates {
     base: string;
     date: string;
     rates: Record<string, number>;
     fetchedAt: number; // timestamp
   }

   export async function fetchRates(base: CurrencyCode = 'EUR'): Promise<ExchangeRates> {
     // 1. Check cache — return if < 1 hour old
     // 2. Fetch from API: GET ${API_URL}?base=${base}&symbols=USD,GBP,CHF
     // 3. Store in localStorage with timestamp
     // 4. On fetch error: return last cached rates (graceful degradation)
   }

   export function convertAmount(amount: number, fromRate: number, toRate: number): number {
     return (amount / fromRate) * toRate;
   }
   ```

2. **`src/features/currency/context/CurrencyContext.tsx`**:
   - Provides `baseCurrency`, `rates`, `isLoading`, `lastUpdated`
   - Fetches rates on mount and when base currency changes
   - Split context pattern

3. **`src/features/currency/components/CurrencySelector.tsx`**:
   - Dropdown: EUR, USD, GBP, CHF
   - Shows current base currency
   - Shows "Rates updated X min ago" indicator
   - Auto-refresh if rates > 1 hour old

4. **`src/features/expenses/components/ExpenseForm.tsx`** — add currency selector:
   - Currency dropdown next to amount field
   - Store `exchangeRate` on the expense at time of entry

5. **`src/features/expenses/types/expense.ts`** — make `currency` required, add `exchangeRate` field

6. **`src/App.tsx`** — add `<CurrencyProvider>` (inside ThemeProvider)

**Commit:** "feat: add multi-currency support with Frankfurter API"

### Step 3: Add budget limits (Commit 3)

**New files:**
- `src/features/budget/context/BudgetContext.tsx`
- `src/features/budget/context/budgetReducer.ts`
- `src/features/budget/components/BudgetSettings.tsx`
- `src/features/budget/components/BudgetAlert.tsx`
- `src/features/budget/components/BudgetProgressBar.tsx`
- `src/features/budget/hooks/useBudget.ts`
- `src/features/budget/index.ts`

**Test files:**
- `tests/features/budget/budgetReducer.test.ts`
- `tests/features/budget/BudgetSettings.test.tsx`
- `tests/features/budget/BudgetAlert.test.tsx`

Tests:
- Budget can be set per category per month
- 80% threshold → yellow warning
- 100% exceeded → red alert
- Budget persists to localStorage
- Progress bar shows correct percentage
- Budget period = calendar month

**Implementation:**

1. **`src/features/budget/context/budgetReducer.ts`**:
   ```typescript
   interface BudgetState {
     budgets: BudgetLimit[];
   }
   type BudgetAction =
     | { type: 'SET_BUDGET'; payload: BudgetLimit }
     | { type: 'REMOVE_BUDGET'; payload: { category: string; month: string } }
     | { type: 'LOAD_BUDGETS'; payload: BudgetLimit[] };
   ```

2. **`src/features/budget/context/BudgetContext.tsx`**:
   - Split state/dispatch contexts
   - Syncs to localStorage

3. **`src/features/budget/components/BudgetSettings.tsx`**:
   - List categories with budget input per month
   - Month selector (current month default)
   - Save/update budget limits

4. **`src/features/budget/components/BudgetAlert.tsx`**:
   - Compares spent amount vs budget limit for each category in current month
   - Yellow warning bar + icon at 80%+
   - Red alert bar + icon at 100%+
   - Uses `aria-live="polite"` for screen reader announcements

5. **`src/features/budget/components/BudgetProgressBar.tsx`**:
   - Visual bar: green → yellow → red based on percentage
   - Shows "X / Y EUR (Z%)" text

6. **`src/pages/BudgetPage.tsx`** — NEW: budget settings page

7. **`src/pages/Dashboard.tsx`** — add `<BudgetAlert>` component

8. **`src/App.tsx`** — add `<BudgetProvider>` (inside CurrencyProvider), add `/budget` route

**Commit:** "feat: add budget limits with visual alerts"

### Step 4: Add spending charts (Commit 4)

**New dependency:**
```bash
npm install recharts@^3
```

**New files:**
- `src/features/charts/components/CategoryPieChart.tsx`
- `src/features/charts/components/MonthlyBarChart.tsx`
- `src/features/charts/index.ts`

**Test files:**
- `tests/features/charts/CategoryPieChart.test.tsx`
- `tests/features/charts/MonthlyBarChart.test.tsx`

Tests:
- Pie chart renders with correct data (one segment per category)
- Bar chart renders monthly totals
- Charts handle empty data gracefully
- Data is pre-aggregated (not raw expenses passed to Recharts)

**Implementation:**

1. **`src/features/charts/components/CategoryPieChart.tsx`**:
   ```typescript
   // Pre-aggregate data with useMemo
   const chartData = useMemo(() =>
     Object.entries(
       expenses.reduce((acc, exp) => {
         acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
         return acc;
       }, {} as Record<string, number>)
     ).map(([name, value]) => ({ name, value })),
     [expenses]
   );
   // Use PieChart, Pie, Cell, Legend, Tooltip from recharts
   ```
   - Color palette for categories
   - Tooltip shows category name and amount
   - Legend shows all categories
   - Responsive container

2. **`src/features/charts/components/MonthlyBarChart.tsx`**:
   - Group expenses by month (YYYY-MM)
   - Bar chart with month on X-axis, total on Y-axis
   - Use `useMemo` for aggregation
   - Responsive container

3. **`src/pages/ChartsPage.tsx`** — NEW: full charts view
   - Both pie chart and bar chart
   - Date range filter (from step 5) integration point
   - Code-split with `React.lazy` (prepared here, activated in v5)

4. **`src/pages/Dashboard.tsx`** — add mini chart widget (small pie chart)

5. **`src/App.tsx`** — add `/charts` route

**Commit:** "feat: add spending charts with Recharts (pie + bar)"

### Step 5: Add date range filter (Commit 5)

**New files:**
- `src/shared/components/DateRangeFilter.tsx`

**Test file:** `tests/shared/components/DateRangeFilter.test.tsx`

Tests:
- Start date and end date inputs render
- Filtering shows only expenses within range
- Clearing dates shows all expenses
- Composes with existing search and sort

**Implementation:**

1. **`src/shared/components/DateRangeFilter.tsx`**:
   - Two `<input type="date">` fields (start, end)
   - Clear button to reset
   - Calls `onFilter({ startDate, endDate })` on change

2. **`src/pages/Dashboard.tsx`** and **`src/pages/ChartsPage.tsx`**:
   - Add `DateRangeFilter` component
   - Filter expenses by date range before displaying

**Commit:** "feat: add date range filter for expenses"

### Step 6: Add recurring expenses (Commit 6)

**Test files:**
- `tests/features/expenses/recurringExpenses.test.ts`
- `tests/features/expenses/ExpenseForm.test.tsx` — update for recurring toggle

Tests:
- Template expense created with recurring config
- Instances generated on app load based on frequency + dates
- Generated instances have `isGenerated: true` and `templateId` set
- Missing instances are generated (catch-up)
- Editing template regenerates future instances
- Deleting template prompts: "Delete future occurrences too?"
- Editing a generated instance detaches from template

**Implementation:**

1. **`src/features/expenses/services/recurringService.ts`** — NEW:
   ```typescript
   /**
    * On app load:
    * 1. Find all template expenses (recurring.isGenerated === false)
    * 2. Calculate which instances should exist based on frequency + startDate + endDate
    * 3. Generate missing instances (isGenerated: true, templateId: template.id)
    * 4. Return generated instances to be added to state
    */
   export function generateRecurringInstances(
     expenses: Expense[],
     today: string // YYYY-MM-DD
   ): Expense[] { ... }

   export function getNextOccurrence(
     date: string,
     frequency: 'weekly' | 'monthly' | 'yearly'
   ): string { ... }
   ```

2. **`src/features/expenses/components/ExpenseForm.tsx`** — add recurring toggle:
   - Checkbox: "Make recurring"
   - If checked, show: frequency dropdown (weekly/monthly/yearly), start date, optional end date
   - Sets `recurring` field on the expense

3. **`src/features/expenses/context/ExpenseContext.tsx`** — generate recurring instances on mount:
   ```typescript
   useEffect(() => {
     const generated = generateRecurringInstances(state.expenses, todayISO());
     if (generated.length > 0) {
       dispatch({ type: 'ADD_EXPENSES', payload: generated });
     }
   }, []); // Run once on mount
   ```
   Add `ADD_EXPENSES` (plural) action to reducer for batch insert.

4. **`src/features/expenses/components/ExpenseItem.tsx`** — show recurring indicator (icon/badge)

**Commit:** "feat: add recurring expenses with template-based generation"

### Step 7: Set up provider tree and update navigation

**`src/App.tsx`** — final provider ordering:

```tsx
<ErrorBoundary>
  <ThemeProvider>        {/* Outermost — rarely changes */}
    <CurrencyProvider>   {/* Changes on currency switch */}
      <BudgetProvider>    {/* Changes on budget edit */}
        <ExpenseProvider> {/* Changes most frequently */}
          <RouterProvider router={router} />
        </ExpenseProvider>
      </BudgetProvider>
    </CurrencyProvider>
  </ThemeProvider>
</ErrorBoundary>
```

**Routes:**

```typescript
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'add', element: <AddExpense /> },
      { path: 'edit/:id', element: <AddExpense /> },
      { path: 'budget', element: <BudgetPage /> },
      { path: 'charts', element: <ChartsPage /> },
    ],
  },
]);
```

**`src/shared/components/Layout.tsx`** — update nav with new links:
- Dashboard (`/`)
- Add Expense (`/add`)
- Budget (`/budget`)
- Charts (`/charts`)
- Theme toggle
- Currency selector

### Step 8: Update StorageService for v4

Update `StorageService` interface and `LocalStorageService`:

```typescript
interface StorageService {
  getExpenses(): Expense[];
  saveExpenses(expenses: Expense[]): void;
  getCategories(): string[];
  saveCategories(categories: string[]): void;
  getBudgets(): BudgetLimit[];
  saveBudgets(budgets: BudgetLimit[]): void;
  getTheme(): 'light' | 'dark';
  saveTheme(theme: 'light' | 'dark'): void;
  getBaseCurrency(): CurrencyCode;
  saveBaseCurrency(currency: CurrencyCode): void;
  getSchemaVersion(): number;
}
```

Handle schema migration from v2 → v4 (add budgets, theme, baseCurrency defaults).

## File Structure

New files added in v4:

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
│   │   │   ├── BudgetContext.tsx
│   │   │   └── budgetReducer.ts
│   │   ├── hooks/
│   │   │   └── useBudget.ts
│   │   └── index.ts
│   ├── currency/
│   │   ├── components/
│   │   │   └── CurrencySelector.tsx
│   │   ├── services/
│   │   │   └── exchangeRateService.ts
│   │   ├── hooks/
│   │   │   └── useCurrency.ts
│   │   ├── context/
│   │   │   └── CurrencyContext.tsx
│   │   └── index.ts
│   ├── theme/
│   │   ├── components/
│   │   │   └── ThemeToggle.tsx
│   │   ├── context/
│   │   │   └── ThemeContext.tsx
│   │   └── index.ts
│   ├── expenses/
│   │   ├── services/
│   │   │   └── recurringService.ts    # NEW
│   │   └── ... (existing)
├── shared/
│   ├── components/
│   │   ├── DateRangeFilter.tsx        # NEW
│   │   └── ... (existing)
├── pages/
│   ├── Dashboard.tsx                  # Updated: charts + budget alerts
│   ├── AddExpense.tsx                 # Updated: currency + recurring
│   ├── BudgetPage.tsx                 # NEW
│   └── ChartsPage.tsx                 # NEW
```

## Dependencies

Add to `package.json`:

```json
{
  "dependencies": {
    "recharts": "^3"
  }
}
```

All other features use React built-in APIs + browser fetch API.

## Tests

| Test File | What It Validates |
|-----------|-------------------|
| `tests/features/theme/ThemeToggle.test.tsx` | Theme toggle, persistence, CSS variable application |
| `tests/features/currency/exchangeRateService.test.ts` | API fetch, caching, TTL, fallback |
| `tests/features/currency/CurrencySelector.test.tsx` | Currency selection, rate display |
| `tests/features/budget/budgetReducer.test.ts` | SET, REMOVE, LOAD budget actions |
| `tests/features/budget/BudgetSettings.test.tsx` | Budget input, save, per-category |
| `tests/features/budget/BudgetAlert.test.tsx` | 80% warning, 100% exceeded alert |
| `tests/features/charts/CategoryPieChart.test.tsx` | Pie chart data aggregation, rendering |
| `tests/features/charts/MonthlyBarChart.test.tsx` | Bar chart monthly data, rendering |
| `tests/shared/components/DateRangeFilter.test.tsx` | Date filtering, clear, composition |
| `tests/features/expenses/recurringExpenses.test.ts` | Template generation, catch-up, detach |
| Updated: `tests/features/expenses/ExpenseForm.test.tsx` | Currency selector, recurring toggle |

### Testing API Calls

For `exchangeRateService` tests:
- Mock `fetch` globally in test setup
- Test successful fetch, cache hit, cache miss, API failure fallback
- Do NOT make real API calls in tests

## Acceptance Criteria

- [ ] Pie chart shows spending breakdown by category
- [ ] Bar chart shows monthly spending trends
- [ ] Chart data is pre-aggregated with `useMemo` (not computed in Recharts)
- [ ] Date range filter works correctly
- [ ] Budget limits can be set per category per month
- [ ] Visual alert (yellow) when budget is 80%+ used
- [ ] Red alert when budget is exceeded (100%+)
- [ ] Currency can be selected (EUR, USD, GBP, CHF)
- [ ] Exchange rates fetched from Frankfurter API and cached (1h TTL)
- [ ] Exchange rate stored per expense at time of entry
- [ ] App works offline with cached rates (graceful degradation)
- [ ] Dark/light theme toggles and persists preference
- [ ] CSS custom properties used for theming
- [ ] Recurring expenses generate instances on app load
- [ ] Recurring template can be edited (future regenerated) or deleted
- [ ] Provider tree ordered: Theme → Currency → Budget → Expense
- [ ] Each feature committed atomically (one per commit)
- [ ] All new features have tests
- [ ] All existing tests still pass
- [ ] Schema migration from v2 → v4 works correctly

## Verification

```bash
# 1. All tests pass
npm run test:run

# 2. Manual verification — one feature at a time
npm run dev

# Theme:
#   Toggle dark/light → UI updates → refresh → persists

# Currency:
#   Select USD → rates load → add expense in USD → stored with rate
#   Disconnect internet → cached rates used → "Rates updated X ago" shows

# Budget:
#   Navigate to /budget → set Food budget to 100 EUR for current month
#   Add Food expenses totaling 85 EUR → yellow warning on dashboard
#   Add more Food expenses past 100 EUR → red alert

# Charts:
#   Navigate to /charts → pie chart shows categories → bar chart shows months
#   Date range filter → charts update

# Recurring:
#   Add expense → check "Make recurring" → set monthly →
#   Refresh app → recurring instances generated

# 3. Check git history
git log --oneline
# → Should show 6+ atomic feature commits

# 4. Build succeeds
npm run build
```
