# Testing Strategy

## Testing Pyramid

| Level | Tool | Location | Purpose |
|-------|------|----------|---------|
| Unit | Vitest 4 | `tests/features/**/*.test.ts` | Reducers, services, hooks |
| Component | Vitest + Testing Library | `tests/components/**/*.test.tsx` | Component rendering + interactions |
| Accessibility | vitest-axe | `tests/accessibility/` | WCAG violation scanning |
| Integration | Vitest + Testing Library | `tests/acceptance/**/*.test.tsx` | Full user workflows |
| E2E | Playwright | `tests/e2e/**/*.spec.ts` | Critical browser journeys |

## Running Tests

```bash
npm run test          # Watch mode (unit + component + a11y)
npm run test:run      # Single run
npm run test:e2e      # Playwright E2E tests
```

## Test Environment

- **jsdom** for unit/component tests (required by vitest-axe)
- **Chromium** for Playwright E2E tests
- `globals: true` — no need to import describe/it/expect

## Coverage Goals

- Unit + component: >80%
- All pages pass accessibility scan
- All critical user journeys covered by E2E

## E2E Test Scenarios

| File | Journey |
|------|---------|
| `add-expense.spec.ts` | Add expense → appears on dashboard → total updates |
| `edit-expense.spec.ts` | Edit expense → verify changes persist |
| `budget-alerts.spec.ts` | Set budget → add expenses → warning → exceeded |
| `theme-toggle.spec.ts` | Toggle theme → persists after reload |
| `currency-switch.spec.ts` | Switch currency → add expense → verify |
| `navigation.spec.ts` | All routes → active links → back navigation |

## Accessibility Testing

vitest-axe runs axe-core against rendered components. All pages are tested for WCAG AA compliance. The test setup extends vitest matchers with `toHaveNoViolations()`.

## Conventions

- Test files mirror source structure
- Use `renderWithProviders()` helper for full-stack rendering
- Mock `fetch` for API-dependent tests
- Use `vi.useFakeTimers()` for time-dependent behavior (debounce)
