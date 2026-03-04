---
title: "CalcApp v5 - Production Quality"
type: feat
date: 2026-03-04
deadline: 2026-03-06
parent_plan: docs/plans/2026-03-04-feat-calcapp-expense-tracker-training-material-plan.md
branch: v5-production
builds_on: v4-features
---

# CalcApp v5 - Production Quality

## Overview

No new features — focus entirely on quality, testing, performance, and production readiness. Add E2E tests (Playwright), accessibility tests (vitest-axe), code splitting, pagination, PWA support, CSV export, ESLint 9 flat config, CI/CD pipeline, and comprehensive documentation.

**Teaching goals:** Automated testing and validation, performance optimization, technical documentation, deployment preparation.

**Course context:** Session 4 - Iteration 4. Students learn quality and production readiness practices.

## Prerequisites

- Branch `v4-features` is complete and all tests pass
- All 6 features working: theme, currency, budget, charts, date range filter, recurring
- Feature-based architecture with split contexts
- Provider tree: Theme → Currency → Budget → Expense
- Recharts 3 installed for charts
- Frankfurter API integration for exchange rates

## Data Model

No changes to the data model. v5 focuses on quality and tooling, not data structure.

## Step-by-Step Implementation

### Step 1: Install v5 dependencies

```bash
npm install -D @playwright/test@^1.58 vitest-axe@^1 vite-plugin-pwa@^1.1 vite-plugin-visualizer@^0.9 eslint@^9 @eslint/js typescript-eslint eslint-plugin-react-hooks prettier@^3
npx playwright install
```

### Step 2: Configure ESLint 9 flat config

**File:** `eslint.config.js` (NOT `.eslintrc` — ESLint 9 uses flat config)

```javascript
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    ignores: ['dist/', 'node_modules/'],
  }
);
```

Add scripts to `package.json`:

```json
{
  "scripts": {
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,css}\""
  }
}
```

Run `npm run lint:fix` and `npm run format` to fix any existing issues.

**Commit:** "chore: add ESLint 9 flat config + Prettier"

### Step 3: Add accessibility tests with vitest-axe

**File:** `tests/setup.ts` — add:
```typescript
import 'vitest-axe/extend-expect';
```

**IMPORTANT:** vitest-axe requires `jsdom` environment (NOT happy-dom). Already configured in v1.

**File:** `tests/accessibility/pages.test.tsx`

```typescript
import { axe, toHaveNoViolations } from 'vitest-axe';
import { render } from '@testing-library/react';
// Import test wrapper with all providers

test('Dashboard has no accessibility violations', async () => {
  const { container } = render(<Dashboard />, { wrapper: AllProviders });
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test('AddExpense has no accessibility violations', async () => { ... });
test('BudgetPage has no accessibility violations', async () => { ... });
test('ChartsPage has no accessibility violations', async () => { ... });
```

**Accessibility fixes to apply:**
- All interactive elements have visible focus indicators (`:focus-visible` styles)
- Color contrast meets WCAG AA (4.5:1 ratio) — check both light and dark themes
- Screen reader announcements for dynamic content (`aria-live="polite"`)
- Skip navigation link at top of page
- Budget alerts and expense totals use `aria-live` regions

Create a test utility `tests/helpers/renderWithProviders.tsx`:
```typescript
export function renderWithProviders(ui: ReactElement) {
  return render(ui, {
    wrapper: ({ children }) => (
      <ThemeProvider>
        <CurrencyProvider>
          <BudgetProvider>
            <ExpenseProvider>
              <MemoryRouter>{children}</MemoryRouter>
            </ExpenseProvider>
          </BudgetProvider>
        </CurrencyProvider>
      </ThemeProvider>
    ),
  });
}
```

**Commit:** "test: add vitest-axe accessibility tests for all pages"

### Step 4: Add E2E tests with Playwright

**File:** `playwright.config.ts`

```typescript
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
```

Add scripts to `package.json`:
```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

**E2E Test files:**

**`tests/e2e/add-expense.spec.ts`**
- Navigate to /add
- Fill out form (amount, description, category, date)
- Submit
- Verify expense appears on dashboard
- Verify total updates

**`tests/e2e/edit-expense.spec.ts`**
- Add an expense
- Click edit
- Modify fields
- Save
- Verify changes appear

**`tests/e2e/budget-alerts.spec.ts`**
- Set budget for a category
- Add expenses approaching limit → yellow warning appears
- Add expenses exceeding limit → red alert appears

**`tests/e2e/theme-toggle.spec.ts`**
- Toggle theme to dark
- Verify UI reflects dark theme
- Reload page
- Verify theme persists

**`tests/e2e/currency-switch.spec.ts`**
- Switch currency to USD
- Add expense in USD
- Verify currency is stored

**`tests/e2e/navigation.spec.ts`**
- Navigate to each route: /, /add, /budget, /charts
- Verify page titles/headings
- Verify nav links work
- Test back navigation

**Commit:** "test: add Playwright E2E tests for critical journeys"

### Step 5: Implement code splitting

**File:** `src/App.tsx` — lazy load ChartsPage (Recharts is ~150KB):

```typescript
import { lazy, Suspense } from 'react';

const ChartsPage = lazy(() => import('./pages/ChartsPage'));

// In router config:
{ path: 'charts', element: <Suspense fallback={<div>Loading charts...</div>}><ChartsPage /></Suspense> }
```

Ensure `ChartsPage` uses a default export for the lazy import to work.

**Verify:** Open Network tab → navigate to /charts → see separate chunk loaded.

**Commit:** "perf: code-split ChartsPage with React.lazy"

### Step 6: Add pagination

**File:** `src/shared/hooks/usePagination.ts`

```typescript
import { useState, useMemo } from 'react';

export function usePagination<T>(items: T[], pageSize = 20) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const paginatedItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  );

  // Reset to page 1 when items change (e.g., after filter)
  // Handle via useEffect or by exposing resetPage

  return { items: paginatedItems, page, totalPages, setPage, totalItems: items.length };
}
```

**File:** `src/shared/components/Pagination.tsx`

```typescript
// Previous / Page N of M / Next buttons
// Accessible: aria-label on buttons, aria-current on active page
```

**Test file:** `tests/shared/hooks/usePagination.test.ts`
- Paginates 50 items into pages of 20
- Page navigation works
- Reset to page 1 when items change

Update `src/features/expenses/components/ExpenseList.tsx`:
- Use `usePagination(filteredAndSortedExpenses, 20)`
- Show `<Pagination>` controls below list

**Commit:** "perf: add pagination to expense list (20 per page)"

### Step 7: Add debounced localStorage writes

**File:** `src/shared/hooks/useDebouncedStorage.ts`

```typescript
import { useEffect, useRef } from 'react';

export function useDebouncedStorage<T>(key: string, value: T, delay = 300) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      localStorage.setItem(key, JSON.stringify(value));
    }, delay);
    return () => clearTimeout(timeoutRef.current);
  }, [key, value, delay]);
}
```

Update `ExpenseProvider`, `BudgetProvider`, and other contexts to use debounced writes instead of immediate `localStorage.setItem` calls.

**Test file:** `tests/shared/hooks/useDebouncedStorage.test.ts`
- Debounces writes by 300ms
- Last value wins when multiple rapid changes occur

**Commit:** "perf: debounce localStorage writes (300ms)"

### Step 8: Add memoization

Apply `React.memo` and `useMemo` where beneficial:

1. **`src/features/expenses/components/ExpenseItem.tsx`** — wrap with `React.memo`:
   ```typescript
   export const ExpenseItem = memo(function ExpenseItem({ expense, onEdit, onDelete }: Props) { ... });
   ```

2. **Dashboard totals and filtered lists** — ensure all computed values use `useMemo`

3. **Chart data** — already uses `useMemo` from v4

**Commit:** "perf: add React.memo and useMemo for computed values"

### Step 9: Configure PWA

**File:** `vite.config.ts` — add PWA plugin:

```typescript
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'CalcApp Expense Tracker',
        short_name: 'CalcApp',
        description: 'Track your expenses with CalcApp',
        theme_color: '#3b82f6',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  // ... test config
});
```

**Create icon files:**
- `public/icons/icon-192.png` — simple app icon (can be placeholder for training)
- `public/icons/icon-512.png` — larger version

**Commit:** "feat: add PWA support with vite-plugin-pwa"

### Step 10: Implement CSV export

**File:** `src/features/expenses/services/csvExportService.ts`

```typescript
/**
 * CSV format: id,date,description,category,amount,currency
 * Header row included
 * Filename: calcapp-expenses-YYYY-MM-DD.csv
 * Respects current filters (search, date range, category)
 */
export function exportToCSV(expenses: Expense[]): void {
  const header = 'id,date,description,category,amount,currency';
  const rows = expenses.map(e =>
    `${e.id},${e.date},"${e.description.replace(/"/g, '""')}",${e.category},${e.amount},${e.currency}`
  );
  const csv = [header, ...rows].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `calcapp-expenses-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
```

**File:** `src/features/expenses/components/ExportButton.tsx`

- "Export CSV" button on Dashboard
- Exports currently filtered/visible expenses
- Accessible label: "Export expenses as CSV"

**Test file:** `tests/features/expenses/csvExportService.test.ts`
- Generates correct CSV format
- Handles descriptions with commas and quotes
- Uses correct filename format

**Commit:** "feat: add CSV export for expenses"

### Step 11: Set up CI/CD

**File:** `.github/workflows/ci.yml`

```yaml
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
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run format:check
      - run: npm run test:run -- --coverage
      - run: npm run build

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

**Commit:** "ci: add GitHub Actions CI/CD pipeline"

### Step 12: Write documentation

**File:** `docs/architecture.md`

Contents:
- Architecture overview (feature-based folder structure)
- Component diagram (text-based, showing features → shared → pages)
- State management pattern (split contexts, useReducer)
- Provider tree ordering and rationale
- StorageService pattern
- Data flow diagram

**File:** `docs/testing-strategy.md`

Contents:
- Testing pyramid: unit → component → integration → E2E
- Tool choices (Vitest 4, Testing Library, Playwright, vitest-axe)
- Coverage goals (>80% unit + component)
- E2E scenario descriptions
- Accessibility testing approach

**File:** `docs/deployment.md`

Contents:
- Build: `npm run build` → `dist/` folder
- Deploy options: Netlify, Vercel, GitHub Pages
- Environment considerations
- PWA notes

**File:** `docs/api-integration.md`

Contents:
- Frankfurter API documentation
- Endpoint: `GET https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF`
- Caching strategy (1h TTL)
- Offline fallback behavior
- Rate storage per expense

**File:** `docs/living-doc.md` — final comprehensive update

**File:** `README.md` — complete project README:

```markdown
# CalcApp Expense Tracker

Training material for the VibeEngineering course.

## Quick Start
npm install && npm run dev

## Scripts
- `npm run dev` — development server
- `npm run build` — production build
- `npm run test` — unit/component tests (watch)
- `npm run test:run` — unit/component tests (single run)
- `npm run test:e2e` — E2E tests (Playwright)
- `npm run lint` — ESLint check
- `npm run format` — Prettier format

## Branch Guide
- `v1-skeleton` — Session 2: CRUD, routing, TDD
- `v2-requirements` — Session 3: FRs, NFRs, V&V
- `v3-architecture` — Session 4 Iter 2: Refactoring
- `v4-features` — Session 4 Iter 3: Advanced features
- `v5-production` — Session 4 Iter 4: Quality + production

## Tech Stack
Vite 7, React 19, TypeScript 5.7, React Router 7, Vitest 4, Playwright, Recharts 3
```

**Commit:** "docs: add architecture, testing, deployment, and API documentation"

### Step 13: Improve mobile design and responsiveness

Polish the frontend design for mobile devices:

1. **Mobile navigation** — improve nav layout with horizontal scrolling and proper spacing on small screens
2. **Expense items** — card-style stacking layout on mobile with better visual hierarchy
3. **Dashboard toolbar** — stack Export CSV button and search bar properly on mobile
4. **Budget page** — improve budget row layout on small screens with full-width inputs
5. **Charts page** — ensure charts container is responsive and doesn't overflow
6. **General polish** — improve empty states, button hover states, and micro-interactions
7. **Dark mode refinements** — ensure consistent styling across all components in dark mode

**Commit:** "style: improve mobile responsiveness and design polish"

### Step 14: Bundle analysis + final audit

Run bundle analysis:
```bash
# vite-plugin-visualizer generates stats.html automatically on build
npm run build
```

Review the bundle visualization:
- Verify Recharts is code-split (not in main bundle)
- Verify no unexpectedly large dependencies
- Check total bundle size

**Lighthouse audit** (run against production build):
```bash
npm run build && npm run preview
# Open Chrome DevTools → Lighthouse → run audit
```

Targets:
- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- Note: 100 is unrealistic for SPAs — don't chase it

Fix any Lighthouse issues discovered.

**Commit:** "perf: optimize bundle based on analysis"

## File Structure

New files in v5:

```
calcapp/
├── .github/
│   └── workflows/
│       └── ci.yml                          # CI/CD pipeline
├── public/
│   └── icons/
│       ├── icon-192.png                    # PWA icon
│       └── icon-512.png                    # PWA icon
├── src/
│   ├── features/
│   │   └── expenses/
│   │       ├── services/
│   │       │   └── csvExportService.ts     # NEW: CSV export
│   │       └── components/
│   │           └── ExportButton.tsx        # NEW: export button
│   ├── shared/
│   │   ├── hooks/
│   │   │   ├── usePagination.ts            # NEW
│   │   │   └── useDebouncedStorage.ts      # NEW
│   │   └── components/
│   │       └── Pagination.tsx              # NEW
├── tests/
│   ├── accessibility/
│   │   └── pages.test.tsx                  # NEW: vitest-axe tests
│   ├── helpers/
│   │   └── renderWithProviders.tsx         # NEW: test utility
│   ├── e2e/
│   │   ├── add-expense.spec.ts            # NEW
│   │   ├── edit-expense.spec.ts           # NEW
│   │   ├── budget-alerts.spec.ts          # NEW
│   │   ├── theme-toggle.spec.ts           # NEW
│   │   ├── currency-switch.spec.ts        # NEW
│   │   └── navigation.spec.ts             # NEW
│   ├── shared/
│   │   └── hooks/
│   │       ├── usePagination.test.ts       # NEW
│   │       └── useDebouncedStorage.test.ts # NEW
│   └── features/
│       └── expenses/
│           └── csvExportService.test.ts    # NEW
├── docs/
│   ├── architecture.md                    # NEW
│   ├── deployment.md                      # NEW
│   ├── testing-strategy.md                # NEW
│   ├── api-integration.md                 # NEW
│   ├── requirements/                      # From v2
│   └── living-doc.md                      # Updated
├── eslint.config.js                       # NEW: ESLint 9 flat config
├── playwright.config.ts                   # NEW
├── README.md                              # NEW / Updated
└── package.json                           # Updated: new scripts + deps
```

## Dependencies

Add to `package.json`:

```json
{
  "devDependencies": {
    "@playwright/test": "^1.58",
    "vitest-axe": "^1",
    "vite-plugin-pwa": "^1.1",
    "vite-plugin-visualizer": "^0.9",
    "eslint": "^9",
    "@eslint/js": "latest",
    "typescript-eslint": "latest",
    "eslint-plugin-react-hooks": "latest",
    "prettier": "^3"
  }
}
```

## Tests

### Test Matrix

| Test Type | Tool | Files | Coverage |
|-----------|------|-------|----------|
| Unit | Vitest 4 | `tests/features/**/*.test.ts` | Hooks, reducers, services, utilities |
| Component | Vitest 4 + Testing Library | `tests/features/**/*.test.tsx` | All components with interactions |
| Accessibility | vitest-axe | `tests/accessibility/pages.test.tsx` | All pages pass automated a11y |
| Integration | Vitest 4 + Testing Library | `tests/acceptance/**/*.test.tsx` | Feature workflows |
| E2E | Playwright | `tests/e2e/**/*.spec.ts` | Critical user journeys |

### E2E Test Scenarios

| File | Journey Tested |
|------|---------------|
| `add-expense.spec.ts` | Full add expense workflow: form → submit → list |
| `edit-expense.spec.ts` | Edit: click → modify → save → verify |
| `budget-alerts.spec.ts` | Set budget → add expenses → yellow warning → red alert |
| `theme-toggle.spec.ts` | Toggle theme → verify UI → reload → persists |
| `currency-switch.spec.ts` | Switch currency → add expense → verify stored |
| `navigation.spec.ts` | All routes accessible, nav links work |

## Acceptance Criteria

- [ ] Test coverage > 80% (unit + component) — check with `vitest run --coverage`
- [ ] All E2E tests pass — `npm run test:e2e`
- [ ] Lighthouse scores: Performance 90+, Accessibility 95+, Best Practices 95+
- [ ] No accessibility violations (vitest-axe scan on all pages)
- [ ] ChartsPage is code-split (`React.lazy`) — verify separate chunk in Network tab
- [ ] Expense list paginated (20 per page) with Previous/Next controls
- [ ] localStorage writes debounced (300ms)
- [ ] `React.memo` on ExpenseItem, `useMemo` for computed values
- [ ] PWA installable on mobile/desktop (manifest + service worker)
- [ ] CSV export works with filtered and unfiltered data
- [ ] CSV correctly escapes descriptions with commas and quotes
- [ ] CI pipeline runs lint, format check, tests, build, and E2E on push
- [ ] ESLint 9 flat config with no violations
- [ ] Prettier formatting consistent across codebase
- [ ] `docs/architecture.md` documents component structure and patterns
- [ ] `docs/testing-strategy.md` documents testing approach
- [ ] `docs/deployment.md` documents build and deploy
- [ ] `docs/api-integration.md` documents Frankfurter API
- [ ] `README.md` has setup, development, and deployment instructions
- [ ] `npm run build` produces optimized production build with no warnings

## Verification

```bash
# 1. Lint + format
npm run lint
npm run format:check

# 2. Unit + component + accessibility tests
npm run test:run -- --coverage
# → Verify coverage > 80%

# 3. E2E tests
npm run test:e2e
# → All 6 spec files pass

# 4. Production build
npm run build
# → No warnings, dist/ created

# 5. PWA check
npm run preview
# → Open in Chrome → Application tab → verify manifest + service worker

# 6. Lighthouse audit
npm run preview
# → Chrome DevTools → Lighthouse → Generate report
# → Performance 90+, Accessibility 95+, Best Practices 95+

# 7. Code splitting
npm run preview
# → Open Network tab → navigate to /charts → verify separate JS chunk loads

# 8. CSV export
# → Dashboard → apply a search filter → click "Export CSV"
# → Verify downloaded CSV contains only filtered expenses
# → Verify CSV format: header row + correct columns

# 9. Pagination
# → Add 25+ expenses → verify pagination controls appear
# → Navigate pages → verify correct items shown

# 10. Documentation
ls docs/
# → architecture.md, deployment.md, testing-strategy.md, api-integration.md,
#   living-doc.md, requirements/
cat README.md
# → Setup, scripts, branch guide, tech stack

# 11. CI pipeline (if pushing to GitHub)
git push
# → Check Actions tab → CI job runs lint, tests, build, E2E
```
