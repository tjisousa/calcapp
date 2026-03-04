---
title: "CalcApp v2 - Requirements & Features"
type: feat
date: 2026-03-04
deadline: 2026-03-06
parent_plan: docs/plans/2026-03-04-feat-calcapp-expense-tracker-training-material-plan.md
branch: v2-requirements
builds_on: v1-skeleton
---

# CalcApp v2 - Requirements & Features

## Overview

Add requirements documentation (FR/NFR/V&V) and implement 5 new functional requirements driven by those docs: edit expenses, category management, sorting, search/filter, and monthly summary. Also address non-functional requirements: accessibility, keyboard navigation, and responsive layout.

**Teaching goals:** Requirements elicitation, functional requirements with acceptance criteria, non-functional requirements, verification and validation, traceability.

**Course context:** Session 3 - Requirements Practice. Students practice writing FRs, NFRs, and V&V requirements on CalcApp.

**Scope warning:** This branch packs 5 FRs + docs + accessibility + responsive. If time is tight during the session, FR-005 (monthly summary) can be deferred to v4.

## Prerequisites

- Branch `v1-skeleton` is complete and all tests pass
- Working CRUD (add/delete), routing (`/`, `/add`), localStorage persistence
- Hardcoded categories: Food, Transport, Housing, Entertainment, Other
- Dependencies already installed: React 19, React Router 7, Vitest 4, Testing Library

## Data Model

Extend the v1 `StorageSchema` to include categories:

```typescript
// src/types/expense.ts — additions for v2

/** Updated StorageSchema — adds categories array */
interface StorageSchema {
  version: number;        // Bump to 2
  expenses: Expense[];
  categories: string[];   // NEW: custom categories list
}

// Default categories (migrated from hardcoded list)
const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'];
```

The `Expense` interface itself is unchanged — `category` remains a `string` field referencing the categories list.

**Category deletion policy:** When a category is deleted, all expenses with that category are reassigned to `"Other"`. The `"Other"` category cannot be deleted.

## Step-by-Step Implementation

### Step 1: Create requirements documentation

Create the requirements docs first — they drive the code changes.

**File:** `docs/requirements/functional-requirements.md`

Document each functional requirement with:
- **ID** (FR-001 through FR-005)
- **Title**
- **Description** — what the feature does
- **User Story** — "As a user, I want to..."
- **Acceptance Criteria** — measurable conditions (Given/When/Then)
- **Priority** — MoSCoW (all are Must for v2)
- **Traceability** — maps to test file

| ID | Title | Summary |
|----|-------|---------|
| FR-001 | Edit existing expense | Edit button → pre-filled form → save changes |
| FR-002 | Category management | Add/remove custom categories; deletion reassigns to "Other" |
| FR-003 | Expense sorting | Sort by date, amount, category (asc/desc) |
| FR-004 | Search/filter expenses | Text search across description field |
| FR-005 | Monthly summary | Show total per month in collapsible sections |

**File:** `docs/requirements/non-functional-requirements.md`

| ID | Title | Measurement |
|----|-------|-------------|
| NFR-001 | Form validation feedback < 100ms | Client-side validation with inline error messages |
| NFR-002 | Accessible form labels | All inputs have `<label>` + ARIA attributes |
| NFR-003 | Keyboard navigable | Tab order, Enter to submit, Escape to cancel |
| NFR-004 | Responsive layout | Works on 320px (mobile) to 1920px (desktop) |

**File:** `docs/requirements/acceptance-criteria.md`

Detailed Given/When/Then scenarios for each FR.

**File:** `docs/requirements/verification-validation.md`

Traceability matrix mapping each FR/NFR to test files:

```
FR-001 → tests/acceptance/fr-001-edit-expense.test.tsx
FR-002 → tests/acceptance/fr-002-categories.test.tsx
FR-003 → tests/acceptance/fr-003-sorting.test.tsx
FR-004 → tests/acceptance/fr-004-search.test.tsx
FR-005 → tests/acceptance/fr-005-monthly.test.tsx
NFR-001 → verified in ExpenseForm.test.tsx
NFR-002 → verified via ARIA checks in component tests
NFR-003 → verified via keyboard interaction tests
NFR-004 → verified via visual/manual testing
```

### Step 2: Update storage for categories (TDD)

**Test file:** `tests/utils/storage.test.ts` — add tests:
- `getCategories()` returns default categories when none stored
- `saveCategories()` persists to localStorage
- Schema migration: v1 data (no categories) gets default categories on read

**Implementation:** Update `src/utils/storage.ts`:
- Add `getCategories(): string[]` and `saveCategories(categories: string[]): void`
- Handle schema migration from v1 → v2 (add categories if missing)
- Bump `SCHEMA_VERSION` to 2

### Step 3: Implement FR-001 — Edit expense (TDD)

**Test file:** `tests/acceptance/fr-001-edit-expense.test.tsx`

Tests:
- Edit button appears on each expense item
- Clicking edit navigates to `/edit/:id` (or opens edit mode)
- Form pre-fills with expense data (amount, description, category, date)
- Saving changes updates the expense in the list
- Saving changes persists to localStorage
- Cancel returns to dashboard without changes

**Test file:** `tests/components/ExpenseForm.test.tsx` — add edit mode tests:
- When `initialExpense` prop is provided, form pre-fills
- Submit calls `onSubmit` with updated expense (same id, new values)

**Implementation changes:**

1. **`src/components/ExpenseForm.tsx`** — add edit mode:
   - Accept optional `initialExpense?: Expense` prop
   - If provided, pre-fill all fields from the expense
   - On submit: if editing, call `onSubmit` with the same `id` and `createdAt`; if adding, generate new id/createdAt

2. **`src/components/ExpenseItem.tsx`** — add edit button:
   - "Edit" button alongside delete button
   - Navigates to edit page or triggers edit mode

3. **`src/pages/AddExpense.tsx`** — update to handle edit:
   - Route: `/edit/:id` — loads expense by id, passes to `ExpenseForm`
   - Rename page or add conditional logic for add vs edit

4. **`src/App.tsx`** — add route:
   ```typescript
   { path: 'edit/:id', element: <AddExpense /> }
   ```

### Step 4: Implement FR-002 — Category management (TDD)

**Test file:** `tests/acceptance/fr-002-categories.test.tsx`

Tests:
- Default categories displayed
- User can add a new category (text input + button)
- Duplicate category names rejected
- User can delete a custom category
- Deleting a category reassigns expenses to "Other"
- Confirmation dialog: "X expenses will be moved to 'Other'. Continue?"
- "Other" category cannot be deleted (button disabled or hidden)
- Empty category name rejected

**Test file:** `tests/components/CategoryManager.test.tsx`

Tests for the component in isolation.

**Implementation:**

1. **`src/components/CategoryManager.tsx`** — NEW:
   - List of current categories
   - Text input + "Add" button to add new category
   - Delete button on each category (except "Other")
   - Confirmation dialog for delete showing affected expense count
   - On delete: reassign expenses, remove category, save both

2. **Route:** Add `/categories` route or include CategoryManager in dashboard as a section/modal

3. **`src/components/ExpenseForm.tsx`** — update category dropdown to load from `getCategories()` instead of hardcoded list

### Step 5: Implement FR-003 — Expense sorting (TDD)

**Test file:** `tests/acceptance/fr-003-sorting.test.tsx`

Tests:
- Sort by date ascending/descending
- Sort by amount ascending/descending
- Sort by category ascending/descending
- Default sort is by date descending (newest first)
- Sort indicator shown on active column

**Test file:** `tests/components/ExpenseList.test.tsx` — add sort tests

**Implementation:**

1. **`src/components/ExpenseList.tsx`** — add sort controls:
   - Sort dropdown or clickable column headers
   - State: `sortField` ('date' | 'amount' | 'category') and `sortDirection` ('asc' | 'desc')
   - Sort logic applied to expense array before rendering
   - Visual indicator for current sort

### Step 6: Implement FR-004 — Search/filter (TDD)

**Test file:** `tests/acceptance/fr-004-search.test.tsx`

Tests:
- Search filters expenses by description (case-insensitive)
- Empty search shows all expenses
- Search composes with sorting (search filters first, then sort applies)
- No results shows "No expenses match your search" message

**Test file:** `tests/components/SearchBar.test.tsx`

Tests for the component in isolation.

**Implementation:**

1. **`src/components/SearchBar.tsx`** — NEW:
   - Text input with search icon/placeholder
   - Calls `onSearch(query: string)` on change
   - Clear button when query is non-empty

2. **`src/components/ExpenseList.tsx`** — integrate search:
   - Add `SearchBar` above the list
   - Filter expenses by description before sorting
   - Show "No expenses match your search" when filtered list is empty

**Filter composition:** Search (FR-004) and sort (FR-003) compose together: search filters first, then sort applies to results. Keep state in the component (no URL query params needed for v2).

### Step 7: Implement FR-005 — Monthly summary (TDD)

**Test file:** `tests/acceptance/fr-005-monthly.test.tsx`

Tests:
- Groups expenses by month (YYYY-MM)
- Shows total per month
- Months displayed in reverse chronological order
- Sections are collapsible (click to expand/collapse)
- Shows expense count per month

**Test file:** `tests/components/MonthlySummary.test.tsx`

**Implementation:**

1. **`src/components/MonthlySummary.tsx`** — NEW:
   - Groups expenses by `date.slice(0, 7)` (YYYY-MM)
   - Renders collapsible sections for each month
   - Shows month name, total amount, expense count
   - Default: current month expanded, others collapsed
   - Uses `<details>/<summary>` for native collapsible (accessible)

2. **`src/pages/Dashboard.tsx`** — add MonthlySummary section below or alongside the expense list

### Step 8: Address NFRs — Accessibility + Responsive

**NFR-001 & NFR-002 — Form validation and labels:**
- Review all inputs in `ExpenseForm.tsx`, `CategoryManager.tsx`, `SearchBar.tsx`
- Ensure every `<input>` has an associated `<label>` with `htmlFor`
- Add `aria-describedby` for error messages
- Inline error messages shown immediately (< 100ms, client-side)

**NFR-003 — Keyboard navigation:**
- Tab order follows logical reading order
- Enter submits forms
- Escape cancels dialogs/modals
- Delete confirmation dialog is keyboard-accessible
- Focus management: after adding expense, focus returns to appropriate element

**NFR-004 — Responsive layout:**
- Update `src/App.css` with responsive styles
- Mobile (320px): single column, stacked form fields, full-width buttons
- Tablet (768px): two-column layout where appropriate
- Desktop (1920px): centered container with max-width
- Use CSS media queries (no CSS framework needed)
- Test at common breakpoints

### Step 9: Update living documentation

**File:** `docs/living-doc.md` — update with:
- New features added in v2
- Links to requirements docs
- Updated route documentation (add `/edit/:id`)
- Requirements methodology used

### Step 10: Verify and commit

1. Run all tests: `npm run test:run`
2. Verify each FR manually in the browser
3. Verify keyboard navigation works
4. Test at mobile and desktop widths
5. Commit on `v2-requirements` branch

## File Structure

New and updated files (additions marked):

```
src/
├── components/
│   ├── ExpenseForm.tsx              # Updated: edit mode support
│   ├── ExpenseList.tsx              # Updated: sort + filter controls
│   ├── ExpenseItem.tsx              # Updated: edit button
│   ├── CategoryManager.tsx          # NEW: manage custom categories
│   ├── SearchBar.tsx                # NEW: text search
│   ├── MonthlySummary.tsx           # NEW: monthly totals
│   └── Layout.tsx                   # Updated: new nav links
├── types/
│   └── expense.ts                   # Updated: DEFAULT_CATEGORIES, StorageSchema v2
├── utils/
│   └── storage.ts                   # Updated: getCategories, saveCategories, migration
├── pages/
│   ├── Dashboard.tsx                # Updated: sort, search, monthly summary
│   └── AddExpense.tsx               # Updated: edit mode via route param
├── App.tsx                          # Updated: new routes
├── App.css                          # Updated: responsive + a11y styles
tests/
├── components/
│   ├── ExpenseForm.test.tsx         # Updated: edit mode tests
│   ├── ExpenseList.test.tsx         # Updated: sort/filter tests
│   ├── CategoryManager.test.tsx     # NEW
│   ├── SearchBar.test.tsx           # NEW
│   └── MonthlySummary.test.tsx      # NEW
├── acceptance/
│   ├── fr-001-edit-expense.test.tsx # NEW
│   ├── fr-002-categories.test.tsx   # NEW
│   ├── fr-003-sorting.test.tsx      # NEW
│   ├── fr-004-search.test.tsx       # NEW
│   └── fr-005-monthly.test.tsx      # NEW
├── utils/
│   └── storage.test.ts             # Updated: category tests
docs/
├── requirements/
│   ├── functional-requirements.md   # NEW
│   ├── non-functional-requirements.md # NEW
│   ├── acceptance-criteria.md       # NEW
│   └── verification-validation.md   # NEW
├── living-doc.md                    # Updated
```

## Dependencies

No new dependencies — v2 uses the same packages as v1. All new functionality is implemented with React + standard DOM APIs.

## Tests

| Test File | What It Validates |
|-----------|-------------------|
| `tests/acceptance/fr-001-edit-expense.test.tsx` | Edit flow: button → form pre-fill → save → persist |
| `tests/acceptance/fr-002-categories.test.tsx` | Add/delete categories, reassign to "Other" policy |
| `tests/acceptance/fr-003-sorting.test.tsx` | Sort by date/amount/category, asc/desc |
| `tests/acceptance/fr-004-search.test.tsx` | Search filters, composition with sort, no results |
| `tests/acceptance/fr-005-monthly.test.tsx` | Monthly grouping, totals, collapsible sections |
| `tests/components/CategoryManager.test.tsx` | CategoryManager component isolation tests |
| `tests/components/SearchBar.test.tsx` | SearchBar component isolation tests |
| `tests/components/MonthlySummary.test.tsx` | MonthlySummary component isolation tests |
| Updated: `tests/components/ExpenseForm.test.tsx` | Edit mode pre-fill and submit |
| Updated: `tests/components/ExpenseList.test.tsx` | Sort and filter integration |
| Updated: `tests/utils/storage.test.ts` | Category storage, schema migration |

### TDD Workflow

For each FR:
1. Write the acceptance test first (red)
2. Write component tests (red)
3. Implement the feature (green)
4. Refactor if needed (green)

## Acceptance Criteria

- [x] `docs/requirements/` contains FR, NFR, acceptance criteria, and V&V docs
- [x] Each FR has a unique ID and maps to acceptance tests (traceability matrix)
- [x] Edit expense works (pre-fills form, saves changes, persists)
- [x] Custom categories can be added and removed
- [x] Deleting a category reassigns its expenses to "Other"
- [x] "Other" category cannot be deleted
- [x] Expenses can be sorted by date, amount, category (asc/desc)
- [x] Search filters expenses by description (case-insensitive)
- [x] Search and sort compose together correctly
- [x] Monthly summary shows correct totals per month
- [x] Monthly sections are collapsible
- [x] All form inputs have proper `<label>` and ARIA attributes
- [x] App is navigable by keyboard (Tab, Enter, Escape)
- [x] Responsive layout works on mobile (320px) and desktop (1920px)
- [x] Schema migration from v1 → v2 works (adds default categories)
- [x] All tests pass (both new and existing)

## Verification

```bash
# 1. All tests pass
npm run test:run

# 2. Manual verification in browser
npm run dev
# → Verify each FR:
#   FR-001: Click edit on expense → form pre-fills → change values → save → updated
#   FR-002: Navigate to category management → add "Groceries" → delete "Food" →
#           confirm reassignment → expenses now show "Other"
#   FR-003: Click sort headers/dropdown → expenses reorder correctly
#   FR-004: Type in search → list filters → clear search → all show
#   FR-005: Monthly summary shows grouped totals → click to collapse/expand

# 3. Keyboard navigation
#   Tab through all interactive elements — logical order
#   Enter submits forms, Escape cancels
#   Focus visible on all interactive elements

# 4. Responsive
#   Open DevTools → toggle device toolbar → test 320px, 768px, 1920px widths

# 5. Requirements docs exist
ls docs/requirements/
# → functional-requirements.md, non-functional-requirements.md,
#   acceptance-criteria.md, verification-validation.md

# 6. Build succeeds
npm run build
```
