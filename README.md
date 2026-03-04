# CalcApp Expense Tracker

Training material for the VibeEngineering course.

## What's in this branch (`v5-production`)

Production-ready version with full test coverage, CI/CD, accessibility, performance optimizations, and PWA support.

- ESLint 9 flat config + Prettier formatting
- Accessibility tests with vitest-axe (WCAG AA compliance)
- Playwright E2E tests for all critical user journeys
- Code-splitting (lazy-loaded ChartsPage), pagination, debounced storage writes
- PWA support (offline-capable via vite-plugin-pwa)
- CSV export for expenses
- Responsive hamburger menu for mobile
- GitHub Actions CI pipeline (lint, format, test, build, E2E)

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
| `npm run preview` | Preview production build |
| `npm run test` | Unit/component tests (watch mode) |
| `npm run test:run` | Unit/component tests (single run) |
| `npm run test:e2e` | Playwright E2E tests |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format |
| `npm run format:check` | Prettier check |

## Tech Stack

Vite 7, React 19, TypeScript 5.9, React Router 7, Vitest 4, Playwright, Recharts 3

## Documentation

- [Architecture](docs/architecture.md)
- [Testing Strategy](docs/testing-strategy.md)
- [Deployment](docs/deployment.md)
- [API Integration](docs/api-integration.md)

## Branch Guide

| Branch | Session | Focus |
|--------|---------|-------|
| `v0-plans` | — | Implementation plans |
| `v1-skeleton` | Session 2 | CRUD, routing, TDD |
| `v2-requirements` | Session 3 | FRs, NFRs, V&V |
| `v3-architecture` | Session 4 Iter 2 | Refactoring |
| `v4-features` | Session 4 Iter 3 | Advanced features |
| **`v5-production`** | **Session 4 Iter 4** | **Quality + production** |
