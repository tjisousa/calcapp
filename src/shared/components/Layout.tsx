import { NavLink, Outlet } from 'react-router';
import { ThemeToggle } from '../../features/theme';
import { CurrencySelector } from '../../features/currency';

export default function Layout() {
  return (
    <div className="app">
      <nav className="nav">
        <h1>CalcApp</h1>
        <div className="nav-links">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/add">Add Expense</NavLink>
          <NavLink to="/budget">Budget</NavLink>
          <NavLink to="/charts">Charts</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </div>
        <CurrencySelector />
        <ThemeToggle />
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
