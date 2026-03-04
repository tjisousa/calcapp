# Verification and Validation -- CalcApp v2

## Overview

This document provides the traceability matrix mapping each functional and non-functional requirement to its corresponding test files and verification methods. It ensures that every requirement is covered by at least one test and that the verification approach is clearly defined.

---

## Traceability Matrix -- Functional Requirements

| Requirement ID | Requirement Title | Test File | Verification Method |
|----------------|-------------------|-----------|---------------------|
| FR-001 | Edit Existing Expense | `tests/acceptance/fr-001-edit-expense.test.tsx` | Automated acceptance tests (React Testing Library) |
| FR-002 | Category Management | `tests/acceptance/fr-002-categories.test.tsx` | Automated acceptance tests (React Testing Library) |
| FR-003 | Expense Sorting | `tests/acceptance/fr-003-sorting.test.tsx` | Automated acceptance tests (React Testing Library) |
| FR-004 | Search and Filter Expenses | `tests/acceptance/fr-004-search.test.tsx` | Automated acceptance tests (React Testing Library) |
| FR-005 | Monthly Summary | `tests/acceptance/fr-005-monthly.test.tsx` | Automated acceptance tests (React Testing Library) |

---

## Traceability Matrix -- Non-Functional Requirements

| Requirement ID | Requirement Title | Test File | Verification Method |
|----------------|-------------------|-----------|---------------------|
| NFR-001 | Form Validation Feedback < 100ms | `tests/nonfunctional/nfr-001-validation-performance.test.tsx` | Performance timing instrumentation (`performance.now()`) |
| NFR-002 | Accessible Form Labels | `tests/nonfunctional/nfr-002-accessibility-labels.test.tsx` | Automated axe-core accessibility audit (WCAG 2.1 AA) |
| NFR-003 | Keyboard Navigable | `tests/nonfunctional/nfr-003-keyboard-navigation.test.tsx` | Automated keyboard simulation tests + manual walkthrough |
| NFR-004 | Responsive Layout | `tests/nonfunctional/nfr-004-responsive-layout.test.tsx` | Visual regression tests at defined breakpoints |

---

## Detailed Test Coverage Mapping

### FR-001: Edit Existing Expense

| Scenario ID | Scenario Description | Verification Type | Status |
|-------------|---------------------|-------------------|--------|
| 1.1 | Open edit form with pre-filled values | Automated | Pending |
| 1.2 | Save edited amount | Automated | Pending |
| 1.3 | Save edited description | Automated | Pending |
| 1.4 | Save edited category | Automated | Pending |
| 1.5 | Cancel edit discards changes | Automated | Pending |
| 1.6 | Cancel edit via Escape key | Automated | Pending |
| 1.7 | Validation error on empty amount | Automated | Pending |
| 1.8 | Validation error on negative amount | Automated | Pending |
| 1.9 | Validation error on empty description | Automated | Pending |
| 1.10 | Edit form shows only one at a time | Automated | Pending |

### FR-002: Category Management

| Scenario ID | Scenario Description | Verification Type | Status |
|-------------|---------------------|-------------------|--------|
| 2.1 | Add a new custom category | Automated | Pending |
| 2.2 | Delete custom category reassigns to "Other" | Automated | Pending |
| 2.3 | Cancel category deletion | Automated | Pending |
| 2.4 | Built-in categories cannot be deleted | Automated | Pending |
| 2.5 | Prevent duplicate category names | Automated | Pending |
| 2.6 | Prevent duplicate names (case-insensitive) | Automated | Pending |
| 2.7 | Empty category name rejected | Automated | Pending |
| 2.8 | Category name maximum length | Automated | Pending |
| 2.9 | New category appears in expense forms | Automated | Pending |
| 2.10 | Delete category with zero assigned expenses | Automated | Pending |

### FR-003: Expense Sorting

| Scenario ID | Scenario Description | Verification Type | Status |
|-------------|---------------------|-------------------|--------|
| 3.1 | Default sort is date descending | Automated | Pending |
| 3.2 | Sort by amount ascending | Automated | Pending |
| 3.3 | Toggle amount sort to descending | Automated | Pending |
| 3.4 | Sort by category ascending | Automated | Pending |
| 3.5 | Sort by category descending | Automated | Pending |
| 3.6 | Sort indicator moves between columns | Automated | Pending |
| 3.7 | Stable sort with equal values | Automated | Pending |
| 3.8 | Sort persists after adding expense | Automated | Pending |

### FR-004: Search and Filter Expenses

| Scenario ID | Scenario Description | Verification Type | Status |
|-------------|---------------------|-------------------|--------|
| 4.1 | Search matches description substring | Automated | Pending |
| 4.2 | Search is case-insensitive | Automated | Pending |
| 4.3 | Search updates results in real time | Automated | Pending |
| 4.4 | No matching results shows empty state | Automated | Pending |
| 4.5 | Clear search restores full list | Automated | Pending |
| 4.6 | Search preserves current sort order | Automated | Pending |
| 4.7 | Search works with special characters | Automated | Pending |
| 4.8 | Search with leading/trailing whitespace | Automated | Pending |
| 4.9 | Empty search field shows all expenses | Automated | Pending |
| 4.10 | Search result count displayed | Automated | Pending |

### FR-005: Monthly Summary

| Scenario ID | Scenario Description | Verification Type | Status |
|-------------|---------------------|-------------------|--------|
| 5.1 | Expenses grouped by month with totals | Automated | Pending |
| 5.2 | Current month expanded by default | Automated | Pending |
| 5.3 | Expand a collapsed month | Automated | Pending |
| 5.4 | Collapse an expanded month | Automated | Pending |
| 5.5 | Months with no expenses not displayed | Automated | Pending |
| 5.6 | Monthly totals update after editing | Automated | Pending |
| 5.7 | Monthly totals update after deleting | Automated | Pending |
| 5.8 | Monthly totals update after adding | Automated | Pending |
| 5.9 | Months in reverse chronological order | Automated | Pending |
| 5.10 | Multiple years displayed correctly | Automated | Pending |
| 5.11 | Keyboard navigation for sections | Automated | Pending |

---

## Non-Functional Test Coverage

### NFR-001: Form Validation Feedback < 100ms

| Test Case | What is Measured | Pass Criteria | Status |
|-----------|-----------------|---------------|--------|
| Validation timing -- amount field | Time from blur event to error render | < 100ms | Pending |
| Validation timing -- description field | Time from blur event to error render | < 100ms | Pending |
| Validation timing -- date field | Time from blur event to error render | < 100ms | Pending |
| Validation timing -- form submit | Time from submit to all error renders | < 100ms | Pending |
| Error message adjacency | Error appears beneath the invalid field | Visual inspection + DOM assertion | Pending |
| Error message clearance | Error disappears on valid input | DOM assertion | Pending |

### NFR-002: Accessible Form Labels

| Test Case | What is Verified | Pass Criteria | Status |
|-----------|-----------------|---------------|--------|
| Label-input association | Every input has a `<label>` with matching `for`/`id` | Zero unassociated inputs | Pending |
| ARIA required attributes | Required inputs have `aria-required="true"` | All mandatory fields | Pending |
| ARIA invalid state | Invalid inputs have `aria-invalid="true"` | On validation failure | Pending |
| ARIA describedby | Error messages linked via `aria-describedby` | On validation failure | Pending |
| axe-core audit -- add form | Full WCAG 2.1 AA audit | Zero violations | Pending |
| axe-core audit -- edit form | Full WCAG 2.1 AA audit | Zero violations | Pending |
| axe-core audit -- category form | Full WCAG 2.1 AA audit | Zero violations | Pending |

### NFR-003: Keyboard Navigable

| Test Case | What is Verified | Pass Criteria | Status |
|-----------|-----------------|---------------|--------|
| Tab order through expense list | Logical left-to-right, top-to-bottom order | All elements reachable | Pending |
| Enter to submit form | Form submits on Enter keypress | Expense created/updated | Pending |
| Escape to cancel edit | Edit form closes on Escape | No changes saved | Pending |
| Escape to close modal | Modal closes on Escape | Focus returns to trigger | Pending |
| Focus indicator visible | Outline/ring on focused element | Always visible | Pending |
| Focus trap in modal | Tab stays within open modal | Cannot tab behind modal | Pending |
| Focus return on modal close | Focus returns to triggering element | Correct element focused | Pending |
| Collapsible section toggle | Enter/Space toggles sections | Section expands/collapses | Pending |

### NFR-004: Responsive Layout

| Test Case | Viewport Width | What is Verified | Status |
|-----------|---------------|-----------------|--------|
| Mobile S layout | 320px | Single column, card layout, no horizontal scroll | Pending |
| Mobile M layout | 375px | Single column, card layout, no horizontal scroll | Pending |
| Tablet layout | 768px | Two-column layout, table view for expenses | Pending |
| Desktop layout | 1024px | Full table layout, side-by-side form and list | Pending |
| Desktop L layout | 1440px | Max-width container, increased spacing | Pending |
| Full HD layout | 1920px | Max-width container, no horizontal scroll | Pending |
| Touch targets on mobile | 320px -- 767px | All interactive elements >= 44x44px | Pending |
| Font size on mobile | 320px -- 767px | Minimum 14px effective font size | Pending |

---

## Verification Methods Summary

| Method | Tool / Framework | Applied To |
|--------|-----------------|------------|
| Automated acceptance tests | React Testing Library + Jest | FR-001 through FR-005 |
| Performance timing | `performance.now()` instrumentation | NFR-001 |
| Accessibility audit | axe-core (jest-axe) | NFR-002 |
| Keyboard simulation | React Testing Library `userEvent.keyboard` | NFR-003 |
| Visual regression | Playwright / Storybook snapshots at breakpoints | NFR-004 |
| Manual testing | Human tester with physical devices | NFR-002, NFR-003, NFR-004 |

---

## Coverage Summary

| Category | Total Requirements | Total Scenarios | Automated | Manual |
|----------|--------------------|-----------------|-----------|--------|
| Functional (FR) | 5 | 49 | 49 | 0 |
| Non-Functional (NFR) | 4 | 29 | 29 | 8 (supplemental) |
| **Total** | **9** | **78** | **78** | **8** |

All 78 automated test scenarios are currently in **Pending** status and will be implemented in the test files referenced in the traceability matrix above.
