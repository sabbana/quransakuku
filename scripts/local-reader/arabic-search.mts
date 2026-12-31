import type { Entry } from "./navigation.mts";

export type ArabicSearchItem = {
  entry: Entry;
  normalized: string;
  normalizedWithDaggerAlef: string;
};

export type ArabicSearchResult = {
  matches: Entry[];
  total: number;
  truncated: boolean;
};

const diacriticsWithoutDagger = /[\u0610-\u061a\u064b-\u065f\u06d6-\u06ed\u0640]/g;

/**
 * Produces a derived search-only string without harakat/tashkeel or Uthmani
 * orthographic marks. Never use this output for displaying canonical Quran text.
 */
export function normalizeArabicForSearch(text: string, options?: { daggerAsAlef?: boolean }): string {
  const daggerReplacement = options?.daggerAsAlef ? "\u0627" : "";
  return text
    .replace(diacriticsWithoutDagger, "")
    .replace(/\u0670/g, daggerReplacement)
    .replace(/[\u0671\u0623\u0625\u0622]/g, "\u0627")
    .replace(/\u0649/g, "\u064a")
    .replace(/\u0624/g, "\u0648")
    .replace(/\u0626/g, "\u064a")
    .replace(/\u0629/g, "\u0647")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildArabicSearchIndex(entries: Entry[]): ArabicSearchItem[] {
  return entries.map((entry) => ({
    entry,
    normalized: normalizeArabicForSearch(entry.text, { daggerAsAlef: false }),
    normalizedWithDaggerAlef: normalizeArabicForSearch(entry.text, { daggerAsAlef: true }),
  }));
}

export function searchArabicVerses(
  index: ArabicSearchItem[],
  rawQuery: string,
  options?: { ignoreHarakat?: boolean; limit?: number },
): ArabicSearchResult {
  const ignoreHarakat = options?.ignoreHarakat ?? true;
  const limit = options?.limit ?? 50;
  const needle = ignoreHarakat ? normalizeArabicForSearch(rawQuery) : rawQuery.trim();
  if (!needle) {
    return { matches: [], total: 0, truncated: false };
  }

  const matches: Entry[] = [];
  let total = 0;
  for (const item of index) {
    const matched = ignoreHarakat
      ? item.normalized.includes(needle) || item.normalizedWithDaggerAlef.includes(needle)
      : item.entry.text.includes(needle);
    if (!matched) continue;
    total++;
    if (matches.length < limit) matches.push(item.entry);
  }
  return { matches, total, truncated: total > matches.length };
}
