import { createBrowserRouter, RouterProvider } from 'react-router';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { ThemeProvider } from './features/theme';
import { CurrencyProvider } from './features/currency';
import { BudgetProvider } from './features/budget';
import { ExpenseProvider } from './features/expenses';
import Layout from './shared/components/Layout';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import EditExpense from './pages/EditExpense';
import Categories from './pages/Categories';
import BudgetPage from './pages/BudgetPage';
import ChartsPage from './pages/ChartsPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'add', element: <AddExpense /> },
      { path: 'edit/:id', element: <EditExpense /> },
      { path: 'categories', element: <Categories /> },
      { path: 'budget', element: <BudgetPage /> },
      { path: 'charts', element: <ChartsPage /> },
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
