import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "sg-theme";

export const THEMES = [
  {
    id: "pure-light",
    name: "Pure Light",
    description: "Crisp white & blue",
    isDark: false,
    metaColor: "#2563eb",
    swatches: ["#ffffff", "#f1f5f9", "#2563eb"],
  },
  {
    id: "midnight-dark",
    name: "Midnight Dark",
    description: "Deep navy & violet",
    isDark: true,
    metaColor: "#0a0f1e",
    swatches: ["#0a0f1e", "#1e293b", "#7c3aed"],
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    description: "Breezy sky & sea",
    isDark: false,
    metaColor: "#0284c7",
    swatches: ["#e0f2fe", "#ffffff", "#0284c7"],
  },
  {
    id: "royal-purple",
    name: "Royal Purple",
    description: "Lavender & plum",
    isDark: false,
    metaColor: "#6d28d9",
    swatches: ["#f5f3ff", "#ddd6fe", "#6d28d9"],
  },
  {
    id: "sunset-orange",
    name: "Sunset Orange",
    description: "Warm peach & amber",
    isDark: false,
    metaColor: "#ea580c",
    swatches: ["#fff7ed", "#fed7aa", "#ea580c"],
  },
  {
    id: "rose-pink",
    name: "Rose Pink",
    description: "Soft blush & magenta",
    isDark: false,
    metaColor: "#db2777",
    swatches: ["#fdf2f8", "#fbcfe8", "#db2777"],
  },
  {
    id: "nature-green",
    name: "Nature Green",
    description: "Fresh mint & emerald",
    isDark: false,
    metaColor: "#059669",
    swatches: ["#f0fdf4", "#bbf7d0", "#059669"],
  },
  {
    id: "golden-luxury",
    name: "Golden Luxury",
    description: "Cream, gold & espresso",
    isDark: false,
    metaColor: "#b45309",
    swatches: ["#fffbeb", "#fde68a", "#b45309"],
  },
];

const VALID_IDS = new Set([...THEMES.map((t) => t.id), "system"]);

const ThemeContext = createContext(null);

function normalizeThemeId(value) {
  if (!value) return "system";
  // Backwards compatibility with previous light/dark keys
  if (value === "light") return "pure-light";
  if (value === "dark") return "midnight-dark";
  return VALID_IDS.has(value) ? value : "system";
}

function getSystemThemeId() {
  if (typeof window === "undefined" || !window.matchMedia) return "pure-light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "midnight-dark"
    : "pure-light";
}

function readStoredTheme() {
  try {
    return normalizeThemeId(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return "system";
  }
}

export function getThemeMeta(themeId) {
  return THEMES.find((t) => t.id === themeId) || THEMES[0];
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);
  const [previewTheme, setPreviewTheme] = useState(null);
  const [systemTheme, setSystemTheme] = useState(getSystemThemeId);

  const effectiveSelection = previewTheme || theme;
  const resolvedTheme =
    effectiveSelection === "system" ? systemTheme : effectiveSelection;
  const themeMeta = getThemeMeta(resolvedTheme);

  const setTheme = useCallback((nextTheme) => {
    const normalized = normalizeThemeId(nextTheme);
    setPreviewTheme(null);
    setThemeState(normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors (private mode / quota exceeded)
    }
  }, []);

  const clearPreview = useCallback(() => {
    setPreviewTheme(null);
  }, []);

  // Track OS color scheme changes live
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemTheme(event.matches ? "midnight-dark" : "pure-light");
    };
    handleChange(media);
    if (media.addEventListener) {
      media.addEventListener("change", handleChange);
      return () => media.removeEventListener("change", handleChange);
    }
    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, []);

  // Apply data-theme attribute, color-scheme, and theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.setAttribute("data-theme-mode", themeMeta.isDark ? "dark" : "light");
    root.style.colorScheme = themeMeta.isDark ? "dark" : "light";

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", themeMeta.metaColor);
    }
  }, [resolvedTheme, themeMeta]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      themeMeta,
      isPreviewing: Boolean(previewTheme),
      setTheme,
      setPreviewTheme,
      clearPreview,
    }),
    [theme, resolvedTheme, themeMeta, previewTheme, setTheme, clearPreview]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
