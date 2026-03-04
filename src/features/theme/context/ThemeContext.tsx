import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "calcapp-theme";

const ThemeStateContext = createContext<Theme | null>(null);
const ThemeToggleContext = createContext<(() => void) | null>(null);

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // localStorage unavailable
  }
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <ThemeStateContext value={theme}>
      <ThemeToggleContext value={toggleTheme}>{children}</ThemeToggleContext>
    </ThemeStateContext>
  );
}

export function useTheme(): Theme {
  const context = useContext(ThemeStateContext);
  if (context === null)
    throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export function useThemeToggle(): () => void {
  const context = useContext(ThemeToggleContext);
  if (!context)
    throw new Error("useThemeToggle must be used within ThemeProvider");
  return context;
}
