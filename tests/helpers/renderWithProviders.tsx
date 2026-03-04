import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ThemeProvider } from "../../src/features/theme";
import { CurrencyProvider } from "../../src/features/currency";
import { BudgetProvider } from "../../src/features/budget";
import { ExpenseProvider } from "../../src/features/expenses";

export function renderWithProviders(ui: ReactElement) {
  return render(ui, {
    wrapper: ({ children }) => (
      <ThemeProvider>
        <CurrencyProvider>
          <BudgetProvider>
            <ExpenseProvider>
              <MemoryRouter>{children}</MemoryRouter>
            </ExpenseProvider>
          </BudgetProvider>
        </CurrencyProvider>
      </ThemeProvider>
    ),
  });
}
