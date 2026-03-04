import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { ThemeToggle } from "../../features/theme";
import { CurrencySelector } from "../../features/currency";

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  function handleNavClick() {
    setMenuOpen(false);
  }

  // Close menu on route change
  const key = location.pathname;

  return (
    <div className="app">
      <nav className="nav">
        <h1>CalcApp</h1>
        <div className="nav-links" data-open={menuOpen || undefined}>
          <NavLink to="/" end onClick={handleNavClick}>
            Dashboard
          </NavLink>
          <NavLink to="/add" onClick={handleNavClick}>
            Add Expense
          </NavLink>
          <NavLink to="/budget" onClick={handleNavClick}>
            Budget
          </NavLink>
          <NavLink to="/charts" onClick={handleNavClick}>
            Charts
          </NavLink>
          <NavLink to="/categories" onClick={handleNavClick}>
            Categories
          </NavLink>
          <div className="nav-menu-extras">
            <CurrencySelector />
            <ThemeToggle />
          </div>
        </div>
        <CurrencySelector />
        <ThemeToggle />
        <button
          className="nav-hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>
      </nav>
      <main className="main" key={key}>
        <Outlet />
      </main>
    </div>
  );
}
