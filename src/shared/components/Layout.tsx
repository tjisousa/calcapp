import { Link, Outlet } from 'react-router';
import { ThemeToggle } from '../../features/theme';
import { CurrencySelector } from '../../features/currency';

export default function Layout() {
  return (
    <div className="app">
      <nav className="nav">
        <h1>CalcApp</h1>
        <div className="nav-links">
          <Link to="/">Dashboard</Link>
          <Link to="/add">Add Expense</Link>
          <Link to="/budget">Budget</Link>
          <Link to="/charts">Charts</Link>
          <Link to="/categories">Categories</Link>
          <CurrencySelector />
          <ThemeToggle />
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
