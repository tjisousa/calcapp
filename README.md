# CalcApp Expense Tracker

Training material for the VibeEngineering course.

## What's in this branch (`v1-skeleton`)

First working version of the app — CRUD operations built with TDD.

- Add and list expenses (amount, description, category, date)
- Dashboard with expense list and total
- Client-side routing (Dashboard, Add Expense)
- localStorage persistence
- Unit tests with Vitest + Testing Library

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

Vite 7, React 19, TypeScript 5.9, React Router 7, Vitest 4

## Branch Guide

| Branch | Session | Focus |
|--------|---------|-------|
| `v0-plans` | — | Implementation plans |
| **`v1-skeleton`** | **Session 2** | **CRUD, routing, TDD** |
| `v2-requirements` | Session 3 | FRs, NFRs, V&V |
| `v3-architecture` | Session 4 Iter 2 | Refactoring |
| `v4-features` | Session 4 Iter 3 | Advanced features |
| `v5-production` | Session 4 Iter 4 | Quality + production |
