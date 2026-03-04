# CalcApp - Living Documentation

## Purpose

Expense Tracker training material for the VibeEngineering course. Students learn AI-assisted development through iterative implementation with TDD.

## Scope

CRUD expenses with localStorage persistence. No backend, no authentication.

## Tech Stack

- Vite 7
- React 19
- TypeScript 5.9
- React Router 7
- Vitest 4

## Data Model

See `src/types/expense.ts` for the canonical `Expense` interface.

Key fields: id, amount (EUR), description, category, date, createdAt.

Categories: Food, Transport, Housing, Entertainment, Other.

## Routes

| Path | Page | Description |
|------|------|-------------|
| `/` | Dashboard | List all expenses with total and delete |
| `/add` | AddExpense | Form to add a new expense |

## How to Run

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run test     # Run tests in watch mode
npm run test:run # Run tests once
npm run build    # Production build
```

## Storage

Data is stored in `localStorage` under key `calcapp-data` as JSON with schema versioning. See `src/utils/storage.ts`.
