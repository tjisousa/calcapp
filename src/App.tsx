import { createBrowserRouter, RouterProvider } from 'react-router';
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
  return <RouterProvider router={router} />;
}
