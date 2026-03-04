import { createBrowserRouter, RouterProvider } from 'react-router';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { ThemeProvider } from './features/theme';
import { CurrencyProvider } from './features/currency';
import { ExpenseProvider } from './features/expenses';
import Layout from './shared/components/Layout';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import EditExpense from './pages/EditExpense';
import Categories from './pages/Categories';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'add', element: <AddExpense /> },
      { path: 'edit/:id', element: <EditExpense /> },
      { path: 'categories', element: <Categories /> },
    ],
  },
]);

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CurrencyProvider>
          <ExpenseProvider>
            <RouterProvider router={router} />
          </ExpenseProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
