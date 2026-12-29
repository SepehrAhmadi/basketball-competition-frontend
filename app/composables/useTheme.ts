export type Theme = "light" | "dark";

const THEME_KEY = "theme";
const DEFAULT_THEME: Theme = "light";

export function useTheme() {
  const theme = useState<Theme>("app-theme", () => DEFAULT_THEME);
  const initialized = useState<boolean>("app-theme-initialized", () => false);

  const applyTheme = (value: Theme) => {
    if (!import.meta.client) return;
    const root = document.documentElement;
    if (value === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const initTheme = () => {
    if (!import.meta.client) return;
    const saved = localStorage.getItem(THEME_KEY);
    const next: Theme =
      saved === "dark" || saved === "light" ? saved : DEFAULT_THEME;
    theme.value = next;
    applyTheme(next);
    initialized.value = true;
  };

  const setTheme = (value: Theme) => {
    theme.value = value;
    applyTheme(value);
    if (import.meta.client) {
      localStorage.setItem(THEME_KEY, value);
    }
  };

  const toggleTheme = () => {
    setTheme(theme.value === "dark" ? "light" : "dark");
  };

  return {
    theme,
    initialized,
    initTheme,
    setTheme,
    toggleTheme,
  };
}
