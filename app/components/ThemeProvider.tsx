"use client";

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  type ColorModePref,
  DEFAULT_THEME_PREFS,
  THEME_STORAGE_KEY,
  type ThemeId,
  type ThemePrefs,
  parseThemePrefs,
  resolveColorMode,
} from "../lib/theme";

type ThemeContextValue = ThemePrefs & {
  resolvedMode: "light" | "dark";
  setTheme: (theme: ThemeId) => void;
  setColorMode: (mode: ColorModePref) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function syncDocumentTheme(theme: ThemeId, resolvedMode: "light" | "dark") {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.colorMode = resolvedMode;
  const canvas = getComputedStyle(root).getPropertyValue("--canvas").trim();
  if (canvas) {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.append(meta);
    }
    meta.content = canvas;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<ThemePrefs>(DEFAULT_THEME_PREFS);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    try {
      setPrefs(parseThemePrefs(localStorage.getItem(THEME_STORAGE_KEY)));
    } catch {
      setPrefs(DEFAULT_THEME_PREFS);
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(media.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const resolvedMode = resolveColorMode(prefs.theme, prefs.colorMode, systemDark);

  useEffect(() => {
    syncDocumentTheme(prefs.theme, resolvedMode);
  }, [prefs.theme, resolvedMode]);

  const persist = useCallback((next: ThemePrefs) => {
    setPrefs(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Keep reading usable even when storage is blocked.
    }
  }, []);

  const setTheme = useCallback(
    (theme: ThemeId) => persist({ ...prefs, theme }),
    [persist, prefs],
  );

  const setColorMode = useCallback(
    (colorMode: ColorModePref) => persist({ ...prefs, colorMode }),
    [persist, prefs],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ ...prefs, resolvedMode, setTheme, setColorMode }),
    [prefs, resolvedMode, setTheme, setColorMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
