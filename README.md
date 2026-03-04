# CalcApp Expense Tracker

Training material for the VibeEngineering course.

## What's in this branch (`v4-features`)

Adds advanced features on top of the refactored architecture: multi-currency, budgets, charts, recurring expenses, and a dark theme.

- Dark/light theme toggle with persistence
- Multi-currency support (EUR, USD, GBP, CHF) via Frankfurter API
- Budget limits per category with visual alerts and progress bars
- Spending charts: category pie chart and monthly bar chart (Recharts)
- Date range filtering
- Recurring expenses (weekly, monthly, yearly)
- Redesigned UI ("Warm Ledger" aesthetic)

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | TypeScript check + production build |
| `npm run test` | Unit tests (watch mode) |
| `npm run test:run` | Unit tests (single run) |
| `npm run lint` | ESLint check |

## Tech Stack

Vite 7, React 19, TypeScript 5.9, React Router 7, Vitest 4, Recharts 3

## Branch Guide

| Branch | Session | Focus |
|--------|---------|-------|
| `v0-plans` | — | Implementation plans |
| `v1-skeleton` | Session 2 | CRUD, routing, TDD |
| `v2-requirements` | Session 3 | FRs, NFRs, V&V |
| `v3-architecture` | Session 4 Iter 2 | Refactoring |
| **`v4-features`** | **Session 4 Iter 3** | **Advanced features** |
| `v5-production` | Session 4 Iter 4 | Quality + production |
