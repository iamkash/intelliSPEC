"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

import {
  PREFERS_DARK_MEDIA_QUERY,
  THEME_STORAGE_COLOR_KEY,
  THEME_STORAGE_MODE_KEY,
} from "@/lib/theme-constants";

type ThemeMode = "light" | "dark";

const THEME_COLOR_VALUES = [
  "default",
  "cobalt",
  "aqua",
  "red",
  "rose",
  "orange",
  "green",
  "blue",
  "yellow",
  "violet",
] as const;

export type ThemeColor = (typeof THEME_COLOR_VALUES)[number];

const isThemeColor = (value: string | null): value is ThemeColor =>
  value !== null && THEME_COLOR_VALUES.includes(value as ThemeColor);

type ThemeContextValue = {
  mode: ThemeMode;
  color: ThemeColor;
  setMode: (mode: ThemeMode) => void;
  setColor: (color: ThemeColor) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const loadMode = (fallback?: ThemeMode): ThemeMode => {
  if (typeof window === "undefined") return fallback ?? "light";
  const prefersDark = window.matchMedia(PREFERS_DARK_MEDIA_QUERY).matches;
  try {
    const stored = localStorage.getItem(THEME_STORAGE_MODE_KEY);
    if (stored === "light" || stored === "dark") return stored;
    if (stored === null) return fallback ?? (prefersDark ? "dark" : "light");
  } catch {}
  return fallback ?? (prefersDark ? "dark" : "light");
};

const loadColor = (fallback?: ThemeColor): ThemeColor => {
  if (typeof window === "undefined") return fallback ?? "default";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_COLOR_KEY);
    if (isThemeColor(stored)) return stored;
  } catch {}
  return fallback ?? "default";
};

const saveMode = (mode: ThemeMode) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(THEME_STORAGE_MODE_KEY, mode);
  } catch {}
};

const saveColor = (color: ThemeColor) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(THEME_STORAGE_COLOR_KEY, color);
  } catch {}
};

const removeSavedMode = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(THEME_STORAGE_MODE_KEY);
  } catch {}
};

type ThemeProviderProps = {
  children: React.ReactNode;
  initialMode?: ThemeMode;
  initialColor?: ThemeColor;
};

export const ThemeProvider = ({
  children,
  initialMode,
  initialColor,
}: ThemeProviderProps) => {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    typeof window === "undefined" ? initialMode ?? "light" : loadMode(initialMode)
  );
  const [color, setColorState] = useState<ThemeColor>(() =>
    typeof window === "undefined" ? initialColor ?? "default" : loadColor(initialColor)
  );
  const [modePersisted, setModePersisted] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(THEME_STORAGE_MODE_KEY) !== null;
    } catch {
      return false;
    }
  });

  useIsomorphicLayoutEffect(() => {
    setModeState(loadMode(initialMode));
    setColorState(loadColor(initialColor));
    setModePersisted(() => {
      if (typeof window === "undefined") return false;
      try {
        return localStorage.getItem(THEME_STORAGE_MODE_KEY) !== null;
      } catch {
        return false;
      }
    });
  }, [initialMode, initialColor]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;

    // Apply mode class
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Apply theme color attribute
    root.setAttribute("data-theme", color);

    if (modePersisted) {
      saveMode(mode);
    } else {
      removeSavedMode();
    }
    saveColor(color);
  }, [mode, color, modePersisted]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const media = window.matchMedia(PREFERS_DARK_MEDIA_QUERY);
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (!modePersisted) {
        setModeState(event.matches ? "dark" : "light");
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_MODE_KEY) {
        if (event.newValue === "light" || event.newValue === "dark") {
          setModePersisted(true);
          setModeState(event.newValue);
        } else if (event.newValue === null) {
          setModePersisted(false);
          setModeState(loadMode(initialMode));
        }
      }
      if (event.key === THEME_STORAGE_COLOR_KEY) {
        if (isThemeColor(event.newValue)) {
          setColorState(event.newValue);
        } else if (event.newValue === null) {
          setColorState(loadColor(initialColor));
        }
      }
    };

    media.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      media.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [modePersisted, initialMode, initialColor]);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModePersisted(true);
    setModeState(newMode);
  }, []);

  const setColor = useCallback((newColor: ThemeColor) => {
    setColorState(newColor);
  }, []);

  const toggleMode = useCallback(() => {
    setModePersisted(true);
    setModeState((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const value = useMemo(
    () => ({
      mode,
      color,
      setMode,
      setColor,
      toggleMode,
    }),
    [mode, color, setMode, setColor, toggleMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
