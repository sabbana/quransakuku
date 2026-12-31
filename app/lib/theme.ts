export type ThemeId =
  | "sakinah"
  | "sandstone"
  | "olive-garden"
  | "ocean-mist"
  | "pearl-mauve"
  | "midnight-emerald";

export type ColorModePref = "light" | "dark" | "system";
export type ResolvedColorMode = "light" | "dark";

export type ThemePrefs = {
  theme: ThemeId;
  colorMode: ColorModePref;
};

export type ThemeOption = {
  id: ThemeId;
  label: string;
  defaultMode: ResolvedColorMode;
};

export const THEME_STORAGE_KEY = "quran-saku:theme-prefs";

export const DEFAULT_THEME_PREFS: ThemePrefs = {
  theme: "sakinah",
  colorMode: "system",
};

export const THEME_OPTIONS: readonly ThemeOption[] = [
  { id: "sakinah", label: "Sakinah", defaultMode: "light" },
  { id: "sandstone", label: "Sandstone", defaultMode: "light" },
  { id: "olive-garden", label: "Olive Garden", defaultMode: "light" },
  { id: "ocean-mist", label: "Ocean Mist", defaultMode: "light" },
  { id: "pearl-mauve", label: "Pearl & Mauve", defaultMode: "light" },
  { id: "midnight-emerald", label: "Midnight Emerald", defaultMode: "dark" },
];

export const COLOR_MODE_OPTIONS: readonly { id: ColorModePref; label: string }[] = [
  { id: "light", label: "Terang" },
  { id: "dark", label: "Gelap" },
  { id: "system", label: "Sistem" },
];

const validThemes = new Set<string>(THEME_OPTIONS.map((option) => option.id));
const validColorModes = new Set<string>(["light", "dark", "system"]);

export function parseThemePrefs(raw: string | null): ThemePrefs {
  if (!raw) return { ...DEFAULT_THEME_PREFS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { ...DEFAULT_THEME_PREFS };
    }
    const { theme, colorMode } = parsed as { theme?: unknown; colorMode?: unknown };
    return {
      theme: typeof theme === "string" && validThemes.has(theme)
        ? (theme as ThemeId)
        : DEFAULT_THEME_PREFS.theme,
      colorMode: typeof colorMode === "string" && validColorModes.has(colorMode)
        ? (colorMode as ColorModePref)
        : DEFAULT_THEME_PREFS.colorMode,
    };
  } catch {
    return { ...DEFAULT_THEME_PREFS };
  }
}

export function resolveColorMode(
  theme: ThemeId,
  colorMode: ColorModePref,
  systemPrefersDark: boolean,
): ResolvedColorMode {
  if (colorMode === "light" || colorMode === "dark") return colorMode;
  if (theme === "midnight-emerald") return "dark";
  return systemPrefersDark ? "dark" : "light";
}

/**
 * Tiny pre-hydration inline script to prevent theme flash before React mounts.
 * Safe against blocked or corrupted localStorage.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var v=${JSON.stringify([...validThemes])};var raw=localStorage.getItem(k);var p=raw?JSON.parse(raw):{};var t=v.indexOf(p.theme)>=0?p.theme:"sakinah";var m=p.colorMode==="light"||p.colorMode==="dark"?p.colorMode:(t==="midnight-emerald"?"dark":(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));document.documentElement.dataset.theme=t;document.documentElement.dataset.colorMode=m;}catch(e){document.documentElement.dataset.theme="sakinah";document.documentElement.dataset.colorMode="light";}})();`;
