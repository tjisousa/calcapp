import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ErrorBoundary } from "./shared/components/ErrorBoundary";
import { ThemeProvider } from "./features/theme";
import { CurrencyProvider } from "./features/currency";
import { BudgetProvider } from "./features/budget";
import { ExpenseProvider } from "./features/expenses";
import Layout from "./shared/components/Layout";
import Dashboard from "./pages/Dashboard";
import AddExpense from "./pages/AddExpense";
import EditExpense from "./pages/EditExpense";
import Categories from "./pages/Categories";
import BudgetPage from "./pages/BudgetPage";

const ChartsPage = lazy(() => import("./pages/ChartsPage"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "add", element: <AddExpense /> },
      { path: "edit/:id", element: <EditExpense /> },
      { path: "categories", element: <Categories /> },
      { path: "budget", element: <BudgetPage /> },
      {
        path: "charts",
        element: (
          <Suspense fallback={<div>Loading charts...</div>}>
            <ChartsPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CurrencyProvider>
          <BudgetProvider>
            <ExpenseProvider>
              <RouterProvider router={router} />
            </ExpenseProvider>
          </BudgetProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
