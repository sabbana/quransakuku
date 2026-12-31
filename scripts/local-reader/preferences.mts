export type ArabicSize = "sm" | "md" | "lg" | "xl";
export type ArabicFont = "amiri" | "scheherazade" | "noto" | "system";
export type ReaderTheme =
  | "sakinah"
  | "sandstone"
  | "olive-garden"
  | "ocean-mist"
  | "pearl-mauve"
  | "midnight-emerald";
export type ColorModePref = "light" | "dark" | "system";
export type ResolvedColorMode = "light" | "dark";

export type ReaderPrefs = {
  arabicSize: ArabicSize;
  arabicFont: ArabicFont;
  theme: ReaderTheme;
  colorMode: ColorModePref;
};

export const prefsStorageKey = "quran-saku:local-reader:prefs";
export const defaultReaderPrefs: ReaderPrefs = {
  arabicSize: "md",
  arabicFont: "amiri",
  theme: "sakinah",
  colorMode: "system",
};
export const arabicSizes: readonly ArabicSize[] = ["sm", "md", "lg", "xl"];
export const arabicFonts: readonly ArabicFont[] = ["amiri", "scheherazade", "noto", "system"];
export const readerThemes: readonly ReaderTheme[] = [
  "sakinah",
  "sandstone",
  "olive-garden",
  "ocean-mist",
  "pearl-mauve",
  "midnight-emerald",
];
export const colorModes: readonly ColorModePref[] = ["system", "light", "dark"];

const validSizes = new Set<string>(arabicSizes);
const validFonts = new Set<string>(arabicFonts);
const validThemes = new Set<string>(readerThemes);
const validColorModes = new Set<string>(colorModes);

const themeLabels: Record<ReaderTheme, string> = {
  sakinah: "Sakinah",
  sandstone: "Sandstone",
  "olive-garden": "Olive Garden",
  "ocean-mist": "Ocean Mist",
  "pearl-mauve": "Pearl & Mauve",
  "midnight-emerald": "Midnight Emerald",
};

const colorModeLabels: Record<ColorModePref, string> = {
  system: "Sistem",
  light: "Terang",
  dark: "Gelap",
};

export function stepArabicSize(current: ArabicSize, delta: -1 | 1): ArabicSize {
  const index = arabicSizes.indexOf(current);
  const next = Math.max(0, Math.min(arabicSizes.length - 1, (index === -1 ? 1 : index) + delta));
  return arabicSizes[next];
}

export function cycleColorMode(current: ColorModePref): ColorModePref {
  const index = colorModes.indexOf(current);
  return colorModes[(index + 1) % colorModes.length];
}

export function cycleReaderTheme(current: ReaderTheme): ReaderTheme {
  const index = readerThemes.indexOf(current);
  return readerThemes[(index + 1) % readerThemes.length];
}

export function themeLabel(theme: ReaderTheme): string {
  return themeLabels[theme];
}

export function colorModeLabel(mode: ColorModePref): string {
  return colorModeLabels[mode];
}

export function resolveColorMode(
  theme: ReaderTheme,
  colorMode: ColorModePref,
  systemPrefersDark: boolean,
): ResolvedColorMode {
  if (colorMode === "light" || colorMode === "dark") return colorMode;
  if (theme === "midnight-emerald") return "dark";
  return systemPrefersDark ? "dark" : "light";
}

type PrefsStorage = Pick<Storage, "getItem" | "setItem">;

export function parseReaderPrefs(raw: string | null): ReaderPrefs {
  if (!raw) return { ...defaultReaderPrefs };
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { ...defaultReaderPrefs };
    }
    const { arabicSize, arabicFont, theme, colorMode } = value as {
      arabicSize?: unknown;
      arabicFont?: unknown;
      theme?: unknown;
      colorMode?: unknown;
    };

    const hasValidColorMode = typeof colorMode === "string" && validColorModes.has(colorMode);
    let resolvedTheme: ReaderTheme = defaultReaderPrefs.theme;
    let resolvedMode: ColorModePref = hasValidColorMode
      ? (colorMode as ColorModePref)
      : defaultReaderPrefs.colorMode;

    if (typeof theme === "string" && validThemes.has(theme)) {
      resolvedTheme = theme as ReaderTheme;
    } else if (theme === "light") {
      resolvedTheme = "sakinah";
      if (!hasValidColorMode) resolvedMode = "light";
    } else if (theme === "dark") {
      resolvedTheme = "sakinah";
      if (!hasValidColorMode) resolvedMode = "dark";
    } else if (theme === "sepia") {
      resolvedTheme = "sandstone";
      if (!hasValidColorMode) resolvedMode = "light";
    }

    return {
      arabicSize: typeof arabicSize === "string" && validSizes.has(arabicSize)
        ? (arabicSize as ArabicSize)
        : defaultReaderPrefs.arabicSize,
      arabicFont: typeof arabicFont === "string" && validFonts.has(arabicFont)
        ? (arabicFont as ArabicFont)
        : defaultReaderPrefs.arabicFont,
      theme: resolvedTheme,
      colorMode: resolvedMode,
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

export function systemPrefersDark(): boolean {
  try {
    return typeof window !== "undefined"
      && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function applyReaderPrefs(
  prefs: ReaderPrefs,
  root: HTMLElement = document.documentElement,
  prefersDark: boolean = systemPrefersDark(),
): ResolvedColorMode {
  const mode = resolveColorMode(prefs.theme, prefs.colorMode, prefersDark);
  root.dataset.theme = prefs.theme;
  root.dataset.colorMode = mode;
  root.dataset.arabicSize = prefs.arabicSize;
  root.dataset.arabicFont = prefs.arabicFont;
  return mode;
}
