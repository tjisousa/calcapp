import { Link, Outlet } from 'react-router';

export default function Layout() {
  return (
    <div className="app">
      <nav className="nav">
        <h1>CalcApp</h1>
        <div className="nav-links">
          <Link to="/">Dashboard</Link>
          <Link to="/add">Add Expense</Link>
          <Link to="/categories">Categories</Link>
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
