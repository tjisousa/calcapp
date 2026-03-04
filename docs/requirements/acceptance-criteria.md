# Acceptance Criteria -- CalcApp v2

## Overview

This document contains detailed Given/When/Then acceptance scenarios for every functional requirement in CalcApp v2. Each requirement includes multiple scenarios covering the happy path, edge cases, and error conditions.

---

## FR-001: Edit Existing Expense

### Scenario 1.1 -- Open edit form with pre-filled values

- **Given** an expense exists with:
  - Amount: $50.00
  - Description: "Groceries"
  - Date: 2026-03-01
  - Category: "Food"
- **When** the user clicks the Edit button on that expense
- **Then** an edit form opens with:
  - Amount field pre-filled with "50.00"
  - Description field pre-filled with "Groceries"
  - Date field pre-filled with "2026-03-01"
  - Category dropdown set to "Food"

### Scenario 1.2 -- Save edited amount

- **Given** the edit form is open for an expense with amount $50.00
- **When** the user changes the amount to $55.00 and clicks Save
- **Then** the edit form closes
- **And** the expense list shows the updated amount $55.00
- **And** the total spending amount increases by $5.00

### Scenario 1.3 -- Save edited description

- **Given** the edit form is open for an expense with description "Groceries"
- **When** the user changes the description to "Weekly groceries at Whole Foods" and clicks Save
- **Then** the expense list shows the updated description "Weekly groceries at Whole Foods"

### Scenario 1.4 -- Save edited category

- **Given** the edit form is open for an expense with category "Food"
- **And** a custom category "Dining" exists
- **When** the user changes the category to "Dining" and clicks Save
- **Then** the expense is now listed under the "Dining" category

### Scenario 1.5 -- Cancel edit discards changes

- **Given** the edit form is open for an expense with amount $50.00
- **When** the user changes the amount to $99.00
- **And** the user clicks Cancel
- **Then** the edit form closes
- **And** the expense still shows the original amount $50.00

### Scenario 1.6 -- Cancel edit via Escape key

- **Given** the edit form is open for an expense
- **When** the user presses the Escape key
- **Then** the edit form closes without saving changes

### Scenario 1.7 -- Validation error on empty amount

- **Given** the edit form is open for an expense
- **When** the user clears the amount field and clicks Save
- **Then** an inline error message "Amount is required" is displayed beneath the amount field
- **And** the form remains open
- **And** the expense is not modified

### Scenario 1.8 -- Validation error on negative amount

- **Given** the edit form is open for an expense
- **When** the user sets the amount to -10 and clicks Save
- **Then** an inline error message "Amount must be greater than 0" is displayed beneath the amount field
- **And** the form remains open

### Scenario 1.9 -- Validation error on empty description

- **Given** the edit form is open for an expense
- **When** the user clears the description field and clicks Save
- **Then** an inline error message "Description is required" is displayed beneath the description field

### Scenario 1.10 -- Edit form shows only one at a time

- **Given** the edit form is open for expense A
- **When** the user clicks the Edit button on expense B
- **Then** the edit form for expense A closes
- **And** the edit form for expense B opens with expense B's values pre-filled

---

## FR-002: Category Management

### Scenario 2.1 -- Add a new custom category

- **Given** the user is on the category management screen
- **And** no category named "Subscriptions" exists
- **When** the user types "Subscriptions" in the category name field and clicks Add
- **Then** "Subscriptions" appears in the category list
- **And** "Subscriptions" is available as an option when adding or editing an expense

### Scenario 2.2 -- Delete a custom category reassigns expenses to "Other"

- **Given** a custom category "Subscriptions" exists
- **And** three expenses are assigned to "Subscriptions"
- **When** the user clicks Delete on the "Subscriptions" category
- **Then** a confirmation dialog appears: "Deleting this category will reassign 3 expense(s) to 'Other'. Continue?"
- **When** the user confirms the deletion
- **Then** "Subscriptions" is removed from the category list
- **And** all three expenses are now assigned to the "Other" category

### Scenario 2.3 -- Cancel category deletion

- **Given** a custom category "Subscriptions" exists with assigned expenses
- **When** the user clicks Delete on "Subscriptions"
- **And** the confirmation dialog appears
- **And** the user clicks Cancel
- **Then** "Subscriptions" remains in the category list
- **And** the assigned expenses are unchanged

### Scenario 2.4 -- Built-in categories cannot be deleted

- **Given** the user is on the category management screen
- **When** the user views the built-in categories "Food", "Transport", and "Other"
- **Then** no Delete button is visible for any built-in category

### Scenario 2.5 -- Prevent duplicate category names

- **Given** a category named "Food" already exists (built-in)
- **When** the user types "Food" in the category name field and clicks Add
- **Then** an error message "A category with this name already exists" is displayed
- **And** no duplicate category is created

### Scenario 2.6 -- Prevent duplicate category names (case-insensitive)

- **Given** a category named "Food" already exists
- **When** the user types "food" in the category name field and clicks Add
- **Then** an error message "A category with this name already exists" is displayed

### Scenario 2.7 -- Empty category name rejected

- **Given** the user is on the category management screen
- **When** the user leaves the category name field empty and clicks Add
- **Then** an inline error message "Category name is required" is displayed

### Scenario 2.8 -- Category name maximum length

- **Given** the user is on the category management screen
- **When** the user types a 51-character string in the category name field and clicks Add
- **Then** an inline error message "Category name must be 50 characters or fewer" is displayed

### Scenario 2.9 -- Newly added category appears in expense forms

- **Given** the user adds a custom category "Healthcare"
- **When** the user opens the Add Expense form
- **Then** "Healthcare" appears as an option in the category dropdown

### Scenario 2.10 -- Delete category with zero assigned expenses

- **Given** a custom category "Unused" exists with no expenses assigned
- **When** the user clicks Delete on "Unused"
- **Then** "Unused" is removed from the category list immediately (no reassignment needed)

---

## FR-003: Expense Sorting

### Scenario 3.1 -- Default sort is date descending

- **Given** the expense list contains expenses dated 2026-01-15, 2026-02-20, and 2026-03-01
- **When** the user loads the expense list
- **Then** expenses are displayed in order: 2026-03-01, 2026-02-20, 2026-01-15
- **And** the Date column header shows a descending sort indicator

### Scenario 3.2 -- Sort by amount ascending

- **Given** the expense list contains amounts $10.00, $50.00, $25.00
- **When** the user clicks the "Amount" column header
- **Then** expenses are displayed in order: $10.00, $25.00, $50.00
- **And** an ascending sort indicator is shown on the "Amount" header

### Scenario 3.3 -- Toggle amount sort to descending

- **Given** expenses are sorted by amount ascending ($10, $25, $50)
- **When** the user clicks the "Amount" column header again
- **Then** expenses are displayed in order: $50.00, $25.00, $10.00
- **And** a descending sort indicator is shown on the "Amount" header

### Scenario 3.4 -- Sort by category ascending

- **Given** the expense list contains expenses in categories "Transport", "Food", "Other"
- **When** the user clicks the "Category" column header
- **Then** expenses are ordered alphabetically by category: "Food", "Other", "Transport"

### Scenario 3.5 -- Sort by category descending

- **Given** expenses are sorted by category ascending
- **When** the user clicks the "Category" column header again
- **Then** expenses are ordered: "Transport", "Other", "Food"

### Scenario 3.6 -- Sort indicator moves between columns

- **Given** the expense list is sorted by amount ascending
- **When** the user clicks the "Date" column header
- **Then** the sort indicator is removed from the "Amount" header
- **And** an ascending sort indicator is shown on the "Date" header

### Scenario 3.7 -- Sort with equal values preserves stable order

- **Given** two expenses both have amount $25.00, with descriptions "Alpha" (added first) and "Beta" (added second)
- **When** the user sorts by amount ascending
- **Then** "Alpha" appears before "Beta" (stable sort preserves insertion order)

### Scenario 3.8 -- Sort persists after adding a new expense

- **Given** the expense list is sorted by amount ascending
- **When** the user adds a new expense with amount $15.00
- **Then** the new expense is inserted in the correct sorted position
- **And** the sort order remains amount ascending

---

## FR-004: Search and Filter Expenses

### Scenario 4.1 -- Search matches description substring

- **Given** the expense list contains:
  - "Weekly groceries" ($50)
  - "Monthly rent" ($1200)
  - "Grocery store run" ($30)
- **When** the user types "grocer" in the search field
- **Then** "Weekly groceries" and "Grocery store run" are displayed
- **And** "Monthly rent" is hidden

### Scenario 4.2 -- Search is case-insensitive

- **Given** the expense list contains "Netflix Subscription"
- **When** the user types "netflix" in the search field
- **Then** "Netflix Subscription" is displayed

### Scenario 4.3 -- Search updates results in real time

- **Given** the expense list contains "Electric bill", "Electricity upgrade", "Water bill"
- **When** the user types "elec" in the search field
- **Then** "Electric bill" and "Electricity upgrade" are displayed immediately without clicking a search button

### Scenario 4.4 -- No matching results shows empty state

- **Given** the expense list contains three expenses
- **When** the user types "xyznonexistent" in the search field
- **Then** no expense rows are displayed
- **And** a message "No expenses match your search" is shown

### Scenario 4.5 -- Clear search restores full list

- **Given** the user has typed "grocer" and the list is filtered to 2 results
- **When** the user clears the search field (backspace or clear button)
- **Then** all expenses are displayed again

### Scenario 4.6 -- Search preserves current sort order

- **Given** the expense list is sorted by amount descending
- **And** expenses include "Groceries" ($50), "Grocery store" ($30), "Rent" ($1200)
- **When** the user types "grocer" in the search field
- **Then** results are displayed as: "Groceries" ($50), "Grocery store" ($30) -- maintaining descending amount order

### Scenario 4.7 -- Search works with special characters

- **Given** the expense list contains an expense with description "Lunch @ Joe's Cafe"
- **When** the user types "@" in the search field
- **Then** "Lunch @ Joe's Cafe" is displayed

### Scenario 4.8 -- Search with leading/trailing whitespace

- **Given** the expense list contains "Groceries"
- **When** the user types "  groceries  " (with spaces) in the search field
- **Then** "Groceries" is displayed (whitespace is trimmed)

### Scenario 4.9 -- Empty search field shows all expenses

- **Given** the search field is empty
- **When** the user focuses the search field and then blurs without typing
- **Then** all expenses remain displayed

### Scenario 4.10 -- Search result count displayed

- **Given** the expense list contains 10 total expenses
- **When** the user types "food" and 3 expenses match
- **Then** a result indicator shows "3 of 10 expenses"

---

## FR-005: Monthly Summary

### Scenario 5.1 -- Expenses grouped by month with totals

- **Given** the user has:
  - $100 in expenses for January 2026
  - $200 in expenses for February 2026
  - $150 in expenses for March 2026
- **When** the user navigates to the monthly summary view
- **Then** three collapsible sections are displayed:
  - "January 2026 -- $100.00"
  - "February 2026 -- $200.00"
  - "March 2026 -- $150.00"

### Scenario 5.2 -- Current month expanded by default

- **Given** the current date is March 2026
- **And** expenses exist for January, February, and March 2026
- **When** the user opens the monthly summary view
- **Then** the "March 2026" section is expanded showing individual expenses
- **And** "January 2026" and "February 2026" sections are collapsed

### Scenario 5.3 -- Expand a collapsed month

- **Given** the monthly summary view is displayed with "January 2026" collapsed
- **When** the user clicks the "January 2026" section header
- **Then** the section expands revealing all January 2026 expenses with their descriptions, amounts, dates, and categories

### Scenario 5.4 -- Collapse an expanded month

- **Given** the "March 2026" section is expanded
- **When** the user clicks the "March 2026" section header
- **Then** the section collapses and individual expenses are hidden
- **And** only the month name and total remain visible

### Scenario 5.5 -- Months with no expenses are not displayed

- **Given** the user has expenses only in January and March 2026 (none in February)
- **When** the user opens the monthly summary view
- **Then** sections for "January 2026" and "March 2026" are displayed
- **And** no section for "February 2026" is displayed

### Scenario 5.6 -- Monthly totals update after editing an expense

- **Given** the monthly summary shows "March 2026 -- $150.00"
- **When** the user edits a March 2026 expense from $50.00 to $75.00
- **Then** the monthly summary updates to "March 2026 -- $175.00"

### Scenario 5.7 -- Monthly totals update after deleting an expense

- **Given** the monthly summary shows "March 2026 -- $150.00"
- **And** one of the March expenses is $50.00
- **When** the user deletes the $50.00 expense
- **Then** the monthly summary updates to "March 2026 -- $100.00"

### Scenario 5.8 -- Monthly totals update after adding an expense

- **Given** the monthly summary shows "March 2026 -- $150.00"
- **When** the user adds a new expense of $25.00 dated March 15, 2026
- **Then** the monthly summary updates to "March 2026 -- $175.00"
- **And** the new expense appears within the expanded March 2026 section

### Scenario 5.9 -- Months displayed in reverse chronological order

- **Given** expenses exist for January, February, and March 2026
- **When** the user opens the monthly summary view
- **Then** sections are ordered: March 2026, February 2026, January 2026 (most recent first)

### Scenario 5.10 -- Multiple years displayed correctly

- **Given** expenses exist for December 2025 and January 2026
- **When** the user opens the monthly summary view
- **Then** sections are displayed as "January 2026" and "December 2025"
- **And** each section shows the correct year in its header

### Scenario 5.11 -- Keyboard navigation for collapsible sections

- **Given** the monthly summary view is displayed
- **When** the user navigates to a month header using Tab and presses Enter
- **Then** the section toggles between expanded and collapsed states

---

## Acceptance Criteria Summary

| FR ID | Total Scenarios | Happy Path | Edge Cases | Error Handling |
|-------|----------------|------------|------------|----------------|
| FR-001 | 10 | 4 | 3 | 3 |
| FR-002 | 10 | 3 | 4 | 3 |
| FR-003 | 8 | 4 | 3 | 1 |
| FR-004 | 10 | 4 | 4 | 2 |
| FR-005 | 11 | 5 | 4 | 2 |
| **Total** | **49** | **20** | **18** | **11** |
