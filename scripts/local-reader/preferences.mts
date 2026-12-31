export type ArabicSize = "sm" | "md" | "lg" | "xl";
export type ArabicFont = "amiri" | "scheherazade" | "noto" | "system";
export type ReaderTheme = "light" | "sepia" | "dark";
export type ReaderPrefs = { arabicSize: ArabicSize; arabicFont: ArabicFont; theme: ReaderTheme };

export const prefsStorageKey = "quran-saku:local-reader:prefs";
export const defaultReaderPrefs: ReaderPrefs = { arabicSize: "md", arabicFont: "amiri", theme: "light" };
export const arabicSizes: readonly ArabicSize[] = ["sm", "md", "lg", "xl"];
export const arabicFonts: readonly ArabicFont[] = ["amiri", "scheherazade", "noto", "system"];
export const readerThemes: readonly ReaderTheme[] = ["light", "sepia", "dark"];

const validSizes = new Set<string>(arabicSizes);
const validFonts = new Set<string>(arabicFonts);
const validThemes = new Set<string>(readerThemes);
const themeLabels: Record<ReaderTheme, string> = {
  light: "Terang",
  sepia: "Sepia",
  dark: "Gelap",
};

export function stepArabicSize(current: ArabicSize, delta: -1 | 1): ArabicSize {
  const index = arabicSizes.indexOf(current);
  const next = Math.max(0, Math.min(arabicSizes.length - 1, (index === -1 ? 1 : index) + delta));
  return arabicSizes[next];
}

export function cycleReaderTheme(current: ReaderTheme): ReaderTheme {
  const index = readerThemes.indexOf(current);
  return readerThemes[(index + 1) % readerThemes.length];
}

export function themeLabel(theme: ReaderTheme): string {
  return themeLabels[theme];
}

type PrefsStorage = Pick<Storage, "getItem" | "setItem">;

export function parseReaderPrefs(raw: string | null): ReaderPrefs {
  if (!raw) return { ...defaultReaderPrefs };
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { ...defaultReaderPrefs };
    }
    const { arabicSize, arabicFont, theme } = value as {
      arabicSize?: unknown;
      arabicFont?: unknown;
      theme?: unknown;
    };
    return {
      arabicSize: typeof arabicSize === "string" && validSizes.has(arabicSize)
        ? (arabicSize as ArabicSize)
        : defaultReaderPrefs.arabicSize,
      arabicFont: typeof arabicFont === "string" && validFonts.has(arabicFont)
        ? (arabicFont as ArabicFont)
        : defaultReaderPrefs.arabicFont,
      theme: typeof theme === "string" && validThemes.has(theme)
        ? (theme as ReaderTheme)
        : defaultReaderPrefs.theme,
    };
  } catch {
    return { ...defaultReaderPrefs };
  }
}

export function readReaderPrefs(storage: PrefsStorage = localStorage): ReaderPrefs {
  try {
    return parseReaderPrefs(storage.getItem(prefsStorageKey));
  } catch {
    return { ...defaultReaderPrefs };
  }
}

export function saveReaderPrefs(prefs: ReaderPrefs, storage: PrefsStorage = localStorage): void {
  try {
    storage.setItem(prefsStorageKey, JSON.stringify(prefs));
  } catch {
    // Keep reading usable when storage is unavailable or blocked.
  }
}

export function applyReaderPrefs(prefs: ReaderPrefs, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = prefs.theme;
  root.dataset.arabicSize = prefs.arabicSize;
  root.dataset.arabicFont = prefs.arabicFont;
}
