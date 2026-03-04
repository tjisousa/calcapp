# CalcApp - Living Documentation

## Purpose

Expense Tracker training material for the VibeEngineering course. Students learn AI-assisted development through iterative implementation with TDD.

## Scope

CRUD expenses with localStorage persistence, custom categories, sorting, search, and monthly summaries. No backend, no authentication.

## Tech Stack

- Vite 7
- React 19
- TypeScript 5.9
- React Router 7
- Vitest 4

## Data Model

See `src/types/expense.ts` for the canonical `Expense` interface.

Key fields: id, amount (EUR), description, category, date, createdAt.

Categories are customizable (default: Food, Transport, Housing, Entertainment, Other). Stored in localStorage alongside expenses (schema v2).

## Routes

| Path | Page | Description |
|------|------|-------------|
| `/` | Dashboard | List expenses with total, sorting, search, monthly summary |
| `/add` | AddExpense | Form to add a new expense |
| `/edit/:id` | EditExpense | Form to edit an existing expense |
| `/categories` | Categories | Manage custom categories (add/delete) |

## Features (v2)

- **FR-001:** Edit existing expenses (pre-filled form)
- **FR-002:** Category management (add/remove, reassign to "Other" on delete)
- **FR-003:** Sort expenses by date, amount, or category (asc/desc)
- **FR-004:** Search/filter expenses by description
- **FR-005:** Monthly summary with collapsible sections

See `docs/requirements/` for full requirements documentation.

## How to Run

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run test     # Run tests in watch mode
npm run test:run # Run tests once
npm run build    # Production build
```

## Storage

Data is stored in `localStorage` under key `calcapp-data` as JSON with schema versioning (currently v2). Includes automatic migration from v1. See `src/utils/storage.ts`.
