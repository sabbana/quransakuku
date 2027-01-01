import { DEFAULT_QARI_ID, EQURAN_QARIS, type QariId } from "./equran.ts";

export type ArabicSize = "sm" | "md" | "lg" | "xl";
export type ArabicFont = "amiri" | "scheherazade" | "noto" | "system";

export type ReadingPrefs = {
  arabicFont: ArabicFont;
  arabicSize: ArabicSize;
  showLatin: boolean;
  showTranslation: boolean;
  qariId: QariId;
};

export const READING_PREFS_STORAGE_KEY = "quran-saku:reading-prefs";

export const ARABIC_SIZES: readonly ArabicSize[] = ["sm", "md", "lg", "xl"];

export const ARABIC_FONT_OPTIONS: readonly { id: ArabicFont; label: string }[] = [
  { id: "amiri", label: "Amiri (klasik)" },
  { id: "scheherazade", label: "Scheherazade New" },
  { id: "noto", label: "Noto Naskh Arabic" },
  { id: "system", label: "Font sistem" },
];

export const DEFAULT_READING_PREFS: ReadingPrefs = {
  arabicFont: "amiri",
  arabicSize: "md",
  showLatin: false,
  showTranslation: true,
  qariId: DEFAULT_QARI_ID,
};

const VALID_FONTS = new Set<string>(ARABIC_FONT_OPTIONS.map((item) => item.id));
const VALID_SIZES = new Set<string>(ARABIC_SIZES);
const VALID_QARIS = new Set<string>(EQURAN_QARIS.map((item) => item.id));

export function parseReadingPrefs(raw: string | null): ReadingPrefs {
  if (!raw) return { ...DEFAULT_READING_PREFS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { ...DEFAULT_READING_PREFS };
    }
    const { arabicFont, arabicSize, showLatin, showTranslation, qariId } = parsed as {
      arabicFont?: unknown;
      arabicSize?: unknown;
      showLatin?: unknown;
      showTranslation?: unknown;
      qariId?: unknown;
    };
    return {
      arabicFont:
        typeof arabicFont === "string" && VALID_FONTS.has(arabicFont)
          ? (arabicFont as ArabicFont)
          : DEFAULT_READING_PREFS.arabicFont,
      arabicSize:
        typeof arabicSize === "string" && VALID_SIZES.has(arabicSize)
          ? (arabicSize as ArabicSize)
          : DEFAULT_READING_PREFS.arabicSize,
      showLatin: typeof showLatin === "boolean" ? showLatin : DEFAULT_READING_PREFS.showLatin,
      showTranslation:
        typeof showTranslation === "boolean"
          ? showTranslation
          : DEFAULT_READING_PREFS.showTranslation,
      qariId:
        typeof qariId === "string" && VALID_QARIS.has(qariId)
          ? (qariId as QariId)
          : DEFAULT_READING_PREFS.qariId,
    };
  } catch {
    return { ...DEFAULT_READING_PREFS };
  }
}

export function stepArabicSize(current: ArabicSize, delta: -1 | 1): ArabicSize {
  const index = ARABIC_SIZES.indexOf(current);
  const next = Math.max(0, Math.min(ARABIC_SIZES.length - 1, (index === -1 ? 1 : index) + delta));
  return ARABIC_SIZES[next];
}

export function applyReadingPrefs(
  prefs: ReadingPrefs,
  root: HTMLElement = document.documentElement,
): void {
  root.dataset.arabicFont = prefs.arabicFont;
  root.dataset.arabicSize = prefs.arabicSize;
}
