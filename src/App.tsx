import { createBrowserRouter, RouterProvider } from 'react-router';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'add', element: <AddExpense /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
