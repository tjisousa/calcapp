import { axe } from "vitest-axe";
import { renderWithProviders } from "../helpers/renderWithProviders";
import Dashboard from "../../src/pages/Dashboard";
import AddExpense from "../../src/pages/AddExpense";
import BudgetPage from "../../src/pages/BudgetPage";
import ChartsPage from "../../src/pages/ChartsPage";

vi.stubGlobal(
  "fetch",
  vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          base: "EUR",
          rates: { USD: 1.1, GBP: 0.85, CHF: 0.95 },
        }),
    }),
  ),
);

test("Dashboard has no accessibility violations", async () => {
  const { container } = renderWithProviders(<Dashboard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("AddExpense has no accessibility violations", async () => {
  const { container } = renderWithProviders(<AddExpense />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("BudgetPage has no accessibility violations", async () => {
  const { container } = renderWithProviders(<BudgetPage />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("ChartsPage has no accessibility violations", async () => {
  const { container } = renderWithProviders(<ChartsPage />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
