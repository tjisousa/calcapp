# Non-Functional Requirements -- CalcApp v2

## Overview

This document defines the non-functional requirements for CalcApp v2. These requirements specify quality attributes that the application must satisfy across performance, accessibility, usability, and responsiveness dimensions. Each requirement includes an identifier, title, description, measurement criteria, verification method, and priority.

---

## NFR-001: Form Validation Feedback < 100ms

**ID:** NFR-001
**Title:** Form Validation Feedback < 100ms
**Priority:** Must
**Category:** Performance

### Description

All form validation must be performed client-side and provide inline error messages within 100 milliseconds of user action (blur, submit, or keystroke depending on field). No server round-trip is required for validation feedback. Errors are displayed directly beneath the relevant input field.

### Measurement Criteria

- Validation logic executes on the client side without network requests.
- Inline error messages appear within 100ms of the triggering event.
- Error messages are displayed adjacent to the field that failed validation.
- Error messages disappear when the user corrects the input.

### Verification Method

- **Automated:** Performance tests measuring time from input event to error message render using `performance.now()` instrumentation.
- **Manual:** Interactive testing confirming error messages appear instantaneously (no perceptible delay).
- **Test file:** `tests/nonfunctional/nfr-001-validation-performance.test.tsx`

### Applicable Fields

| Field | Validation Rule | Trigger Event |
|-------|----------------|---------------|
| Amount | Required, numeric, greater than 0 | Blur, Submit |
| Description | Required, max 200 characters | Blur, Submit |
| Date | Required, valid date format, not in the future | Blur, Submit |
| Category | Required, must be from available list | Submit |
| Category Name (management) | Required, unique, max 50 characters | Blur, Submit |

---

## NFR-002: Accessible Form Labels

**ID:** NFR-002
**Title:** Accessible Form Labels
**Priority:** Must
**Category:** Accessibility

### Description

Every form input in the application must have an associated `<label>` element with a `for` attribute matching the input's `id`. Additionally, inputs must include appropriate ARIA attributes to support screen readers and assistive technologies. Error states must be communicated via `aria-invalid` and `aria-describedby` referencing the error message element.

### Measurement Criteria

- Every `<input>`, `<select>`, and `<textarea>` element has a corresponding `<label>` element with a matching `for`/`id` pair.
- All inputs include `aria-required="true"` when the field is mandatory.
- Invalid inputs include `aria-invalid="true"` when in an error state.
- Error messages are linked to their inputs via `aria-describedby`.
- Form groups use `<fieldset>` and `<legend>` where semantically appropriate.

### Verification Method

- **Automated:** Accessibility audit using axe-core integrated into the test suite; all forms must produce zero violations at WCAG 2.1 AA level.
- **Manual:** Screen reader testing with VoiceOver (macOS) confirming all labels are announced.
- **Test file:** `tests/nonfunctional/nfr-002-accessibility-labels.test.tsx`

### ARIA Attribute Reference

| State | Attributes Applied |
|-------|--------------------|
| Default (valid) | `aria-required="true"` |
| Error (invalid) | `aria-required="true"`, `aria-invalid="true"`, `aria-describedby="[error-id]"` |
| Disabled | `aria-disabled="true"`, `disabled` |

---

## NFR-003: Keyboard Navigable

**ID:** NFR-003
**Title:** Keyboard Navigable
**Priority:** Must
**Category:** Usability / Accessibility

### Description

The entire application must be fully operable using only a keyboard. This includes navigating between interactive elements with the Tab key, activating buttons and links with Enter or Space, closing modals and cancelling operations with Escape, and maintaining a visible focus indicator on the currently focused element at all times.

### Measurement Criteria

- All interactive elements (inputs, buttons, links, collapsible sections) are reachable via Tab / Shift+Tab.
- Tab order follows a logical reading order (left-to-right, top-to-bottom).
- Buttons and links activate on Enter or Space keypress.
- Modals and edit forms close on Escape keypress without saving.
- A visible focus indicator (outline or ring) is present on the focused element.
- Focus is trapped within open modals (Tab does not move focus behind the modal).
- When a modal closes, focus returns to the element that triggered it.

### Verification Method

- **Automated:** Integration tests simulating keyboard-only navigation through all workflows.
- **Manual:** Full keyboard walkthrough of add, edit, delete, sort, search, and monthly summary workflows.
- **Test file:** `tests/nonfunctional/nfr-003-keyboard-navigation.test.tsx`

### Key Bindings

| Key | Action |
|-----|--------|
| Tab | Move focus to next interactive element |
| Shift + Tab | Move focus to previous interactive element |
| Enter | Submit form / Activate button / Expand/collapse section |
| Space | Activate button / Toggle checkbox |
| Escape | Close modal / Cancel edit / Clear search |

---

## NFR-004: Responsive Layout

**ID:** NFR-004
**Title:** Responsive Layout
**Priority:** Must
**Category:** Usability / Design

### Description

The application layout must adapt to viewport widths ranging from 320px (small mobile) to 1920px (full HD desktop). All content must be readable, all interactive elements must be tappable/clickable, and no horizontal scrolling should occur at any supported breakpoint. The layout uses a mobile-first approach with progressive enhancement for larger screens.

### Measurement Criteria

- No horizontal scrollbar appears at any width between 320px and 1920px.
- All text remains readable (minimum 14px effective font size on mobile).
- Touch targets are at least 44x44 CSS pixels on viewports below 768px.
- The expense list switches from a table layout (desktop) to a card layout (mobile) at 768px breakpoint.
- Forms stack vertically on mobile and use multi-column layout on desktop.
- Collapsible monthly summary sections are fully functional at all breakpoints.

### Verification Method

- **Automated:** Visual regression tests at breakpoints 320px, 375px, 768px, 1024px, 1440px, and 1920px.
- **Manual:** Manual testing on physical devices (iPhone SE, iPad, desktop monitor).
- **Test file:** `tests/nonfunctional/nfr-004-responsive-layout.test.tsx`

### Breakpoints

| Breakpoint | Width Range | Layout Behavior |
|------------|-------------|-----------------|
| Mobile S | 320px -- 374px | Single column, card layout, stacked form fields |
| Mobile M | 375px -- 767px | Single column, card layout, stacked form fields |
| Tablet | 768px -- 1023px | Two-column where appropriate, table layout for expenses |
| Desktop | 1024px -- 1439px | Full table layout, side-by-side form and list |
| Desktop L | 1440px -- 1920px | Full table layout with increased spacing and max-width container |

---

## Requirements Summary

| ID | Title | Category | Priority | Test File |
|----|-------|----------|----------|-----------|
| NFR-001 | Form Validation Feedback < 100ms | Performance | Must | `tests/nonfunctional/nfr-001-validation-performance.test.tsx` |
| NFR-002 | Accessible Form Labels | Accessibility | Must | `tests/nonfunctional/nfr-002-accessibility-labels.test.tsx` |
| NFR-003 | Keyboard Navigable | Usability / Accessibility | Must | `tests/nonfunctional/nfr-003-keyboard-navigation.test.tsx` |
| NFR-004 | Responsive Layout | Usability / Design | Must | `tests/nonfunctional/nfr-004-responsive-layout.test.tsx` |
