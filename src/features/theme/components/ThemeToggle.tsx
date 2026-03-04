import { useTheme, useThemeToggle } from "../context/ThemeContext";

export default function ThemeToggle() {
  const theme = useTheme();
  const toggleTheme = useThemeToggle();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Toggle dark mode"
      className="theme-toggle"
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
}
