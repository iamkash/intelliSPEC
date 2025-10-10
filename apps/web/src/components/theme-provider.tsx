"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY_MODE = "intellispec.theme.mode";
const STORAGE_KEY_COLOR = "intellispec.theme.color";

type ThemeMode = "light" | "dark";
type ThemeColor =
  | "default"
  | "red"
  | "rose"
  | "orange"
  | "green"
  | "blue"
  | "yellow"
  | "violet";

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

const loadMode = (): ThemeMode => {
  if (typeof window === "undefined") return "light";
  try {
    const stored = localStorage.getItem(STORAGE_KEY_MODE);
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return "light";
};

const loadColor = (): ThemeColor => {
  if (typeof window === "undefined") return "default";
  try {
    const stored = localStorage.getItem(STORAGE_KEY_COLOR);
    if (stored) return stored as ThemeColor;
  } catch {}
  return "default";
};

const saveMode = (mode: ThemeMode) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_MODE, mode);
  } catch {}
};

const saveColor = (color: ThemeColor) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_COLOR, color);
  } catch {}
};

type ThemeProviderProps = {
  children: React.ReactNode;
};

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [color, setColorState] = useState<ThemeColor>("default");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const loadedMode = loadMode();
    const loadedColor = loadColor();
    setModeState(loadedMode);
    setColorState(loadedColor);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;

    // Apply mode class
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Apply theme color attribute
    root.setAttribute("data-theme", color);

    saveMode(mode);
    saveColor(color);
  }, [mode, color, mounted]);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode);
  }, []);

  const setColor = useCallback((newColor: ThemeColor) => {
    setColorState(newColor);
  }, []);

  const toggleMode = useCallback(() => {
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

  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
