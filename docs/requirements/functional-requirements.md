# Functional Requirements -- CalcApp v2

## Overview

This document defines the functional requirements for CalcApp v2. Each requirement includes an identifier, title, description, user story, acceptance criteria in Given/When/Then format, priority level, and traceability to acceptance test files.

---

## FR-001: Edit Existing Expense

**ID:** FR-001
**Title:** Edit Existing Expense
**Priority:** Must
**Traceability:** `tests/acceptance/fr-001-edit-expense.test.tsx`

### Description

Users must be able to edit any previously recorded expense. An edit button is displayed alongside each expense entry. Clicking it opens a pre-filled form with the expense's current values (amount, description, date, category). The user modifies the desired fields and saves the changes, which are persisted immediately and reflected in all views (list, totals, monthly summary).

### User Story

> As a user, I want to edit an existing expense so that I can correct mistakes or update details without deleting and re-creating the entry.

### Acceptance Criteria

**Scenario 1 -- Happy path: edit and save**

- **Given** an expense with amount $50.00, description "Groceries", date 2026-03-01, and category "Food" exists in the expense list
- **When** the user clicks the Edit button for that expense
- **Then** a form opens pre-filled with amount $50.00, description "Groceries", date 2026-03-01, and category "Food"

- **When** the user changes the amount to $55.00 and clicks Save
- **Then** the expense list displays the updated amount $55.00
- **And** the total reflects the $5.00 increase

**Scenario 2 -- Cancel editing**

- **Given** the edit form is open for an expense
- **When** the user clicks Cancel or presses Escape
- **Then** the form closes without saving any changes
- **And** the original expense values remain unchanged

**Scenario 3 -- Validation on edit**

- **Given** the edit form is open for an expense
- **When** the user clears the amount field and clicks Save
- **Then** an inline validation error is displayed on the amount field
- **And** the form remains open with the invalid state highlighted

---

## FR-002: Category Management

**ID:** FR-002
**Title:** Category Management
**Priority:** Must
**Traceability:** `tests/acceptance/fr-002-categories.test.tsx`

### Description

Users must be able to add custom expense categories and remove existing custom categories. When a custom category is deleted, all expenses previously assigned to that category are automatically reassigned to the built-in "Other" category. Built-in categories (e.g., "Food", "Transport", "Other") cannot be deleted.

### User Story

> As a user, I want to create and remove custom categories so that I can organize my expenses in a way that fits my personal spending habits.

### Acceptance Criteria

**Scenario 1 -- Add a custom category**

- **Given** the user is on the category management screen
- **When** the user enters "Subscriptions" in the new category name field and clicks Add
- **Then** "Subscriptions" appears in the list of available categories
- **And** "Subscriptions" is selectable when adding or editing an expense

**Scenario 2 -- Delete a custom category with reassignment**

- **Given** a custom category "Subscriptions" exists and two expenses are assigned to it
- **When** the user deletes the "Subscriptions" category
- **Then** "Subscriptions" is removed from the category list
- **And** both expenses previously assigned to "Subscriptions" are now assigned to "Other"

**Scenario 3 -- Prevent deletion of built-in categories**

- **Given** the user is on the category management screen
- **When** the user views the built-in category "Food"
- **Then** no delete button is displayed for "Food"

**Scenario 4 -- Duplicate category name**

- **Given** a category named "Food" already exists
- **When** the user tries to add a new category named "Food"
- **Then** an error message is displayed: "A category with this name already exists"
- **And** the duplicate is not created

---

## FR-003: Expense Sorting

**ID:** FR-003
**Title:** Expense Sorting
**Priority:** Must
**Traceability:** `tests/acceptance/fr-003-sorting.test.tsx`

### Description

Users must be able to sort the expense list by date, amount, or category. Each sort field supports both ascending and descending order. Clicking a column header toggles the sort direction. The current sort field and direction are visually indicated.

### User Story

> As a user, I want to sort my expenses by date, amount, or category so that I can quickly find and analyze specific spending patterns.

### Acceptance Criteria

**Scenario 1 -- Sort by amount ascending**

- **Given** the expense list contains entries with amounts $10, $50, $25
- **When** the user clicks the "Amount" column header once
- **Then** the expenses are displayed in order: $10, $25, $50
- **And** an ascending sort indicator is shown on the "Amount" header

**Scenario 2 -- Toggle sort direction**

- **Given** the expense list is sorted by amount ascending
- **When** the user clicks the "Amount" column header again
- **Then** the expenses are displayed in order: $50, $25, $10
- **And** a descending sort indicator is shown on the "Amount" header

**Scenario 3 -- Sort by date descending (default)**

- **Given** the user loads the expense list for the first time
- **When** the list renders
- **Then** expenses are sorted by date in descending order (most recent first)

**Scenario 4 -- Sort by category alphabetically**

- **Given** the expense list contains expenses in categories "Transport", "Food", "Other"
- **When** the user clicks the "Category" column header once
- **Then** expenses are grouped alphabetically: "Food", "Other", "Transport"

---

## FR-004: Search and Filter Expenses

**ID:** FR-004
**Title:** Search and Filter Expenses
**Priority:** Must
**Traceability:** `tests/acceptance/fr-004-search.test.tsx`

### Description

Users must be able to search expenses by typing text into a search field. The search matches against the expense description field. Results are filtered in real time as the user types. Clearing the search field restores the full expense list.

### User Story

> As a user, I want to search my expenses by description so that I can quickly locate a specific expense without scrolling through the entire list.

### Acceptance Criteria

**Scenario 1 -- Search with matching results**

- **Given** the expense list contains entries with descriptions "Weekly groceries", "Monthly rent", "Grocery store"
- **When** the user types "grocer" in the search field
- **Then** only "Weekly groceries" and "Grocery store" are displayed
- **And** "Monthly rent" is hidden

**Scenario 2 -- Search is case-insensitive**

- **Given** the expense list contains an entry with description "Netflix Subscription"
- **When** the user types "netflix" in the search field
- **Then** "Netflix Subscription" is displayed in the results

**Scenario 3 -- No matching results**

- **Given** the expense list contains entries
- **When** the user types "xyznonexistent" in the search field
- **Then** no expenses are displayed
- **And** a message "No expenses match your search" is shown

**Scenario 4 -- Clear search restores full list**

- **Given** the user has typed "grocer" in the search field and the list is filtered
- **When** the user clears the search field
- **Then** all expenses are displayed again

**Scenario 5 -- Search preserves current sort order**

- **Given** the expense list is sorted by amount descending
- **When** the user types a search query
- **Then** the filtered results maintain the amount descending sort order

---

## FR-005: Monthly Summary

**ID:** FR-005
**Title:** Monthly Summary
**Priority:** Must
**Traceability:** `tests/acceptance/fr-005-monthly.test.tsx`

### Description

The application must display a monthly summary view that groups expenses by calendar month. Each month is shown as a collapsible section with the month name, year, and total spending for that month. Expanding a section reveals the individual expenses within that month. The current month is expanded by default.

### User Story

> As a user, I want to see my spending summarized by month in collapsible sections so that I can quickly review my monthly totals and drill into specific months when needed.

### Acceptance Criteria

**Scenario 1 -- Monthly totals displayed**

- **Given** the user has expenses of $100 in January 2026 and $200 in February 2026
- **When** the user navigates to the monthly summary view
- **Then** a section labeled "January 2026" shows a total of $100.00
- **And** a section labeled "February 2026" shows a total of $200.00

**Scenario 2 -- Collapse and expand a month**

- **Given** the monthly summary view is displayed with "February 2026" expanded
- **When** the user clicks the "February 2026" section header
- **Then** the section collapses and individual expenses are hidden
- **When** the user clicks the "February 2026" section header again
- **Then** the section expands and individual expenses are visible

**Scenario 3 -- Current month expanded by default**

- **Given** the current date is in March 2026
- **When** the user opens the monthly summary view
- **Then** the "March 2026" section is expanded by default
- **And** all other month sections are collapsed

**Scenario 4 -- Month with no expenses**

- **Given** the user has no expenses recorded for April 2026
- **When** the user views the monthly summary
- **Then** no section for "April 2026" is displayed

---

## Requirements Summary

| ID | Title | Priority | Traceability |
|----|-------|----------|--------------|
| FR-001 | Edit Existing Expense | Must | `tests/acceptance/fr-001-edit-expense.test.tsx` |
| FR-002 | Category Management | Must | `tests/acceptance/fr-002-categories.test.tsx` |
| FR-003 | Expense Sorting | Must | `tests/acceptance/fr-003-sorting.test.tsx` |
| FR-004 | Search and Filter Expenses | Must | `tests/acceptance/fr-004-search.test.tsx` |
| FR-005 | Monthly Summary | Must | `tests/acceptance/fr-005-monthly.test.tsx` |
