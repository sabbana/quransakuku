export type LibraryKind = "bookmark" | "catatan" | "riwayat";
export type LibraryOrder = "newest" | "surah";

export type LibraryItem = {
  kind: LibraryKind;
  kindLabel: string;
  id: string;
  surah: number;
  ayah: number;
  page: number;
  juz: number;
  surahName: string;
  surahTname: string;
  reference: string;
  title: string;
  href: string;
  preview?: string;
  at?: number;
};

export type LibraryCollectionGroup = {
  kind: LibraryKind;
  label: string;
  items: LibraryItem[] | null;
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").trim();
}

function compactLatin(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function matchesQuery(item: LibraryItem, rawQuery: string): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  const compact = compactLatin(trimmed);
  const haystacks = [
    item.reference,
    `surah ${item.surah}`,
    `hal ${item.page}`,
    `halaman ${item.page}`,
    `juz ${item.juz}`,
    item.surahName,
    item.surahTname,
    item.title,
    item.preview ?? "",
  ];
  if (haystacks.some((text) => text.toLowerCase().includes(lower))) return true;
  if (compact && (compactLatin(item.surahTname).includes(compact) || compactLatin(item.reference).includes(compact))) {
    return true;
  }
  const tokens = normalize(trimmed).split(" ").filter(Boolean);
  if (tokens.length <= 1) return false;
  const combined = normalize(haystacks.join(" "));
  return tokens.every((token) => combined.includes(token));
}

export function filterLibraryGroups(
  groups: LibraryCollectionGroup[],
  rawQuery: string,
  category: string,
): LibraryCollectionGroup[] {
  const selected = category === "all" ? groups : groups.filter((group) => group.kind === category);
  if (!rawQuery.trim()) return selected;
  return selected.map((group) => ({
    ...group,
    items: group.items === null ? null : group.items.filter((item) => matchesQuery(item, rawQuery)),
  }));
}

export function sortLibraryItems(items: LibraryItem[], order: LibraryOrder): LibraryItem[] {
  return [...items].sort((a, b) => {
    if (order === "surah") {
      return a.surah - b.surah || a.ayah - b.ayah || (b.at ?? 0) - (a.at ?? 0);
    }
    const aHas = typeof a.at === "number" && Number.isFinite(a.at);
    const bHas = typeof b.at === "number" && Number.isFinite(b.at);
    if (aHas !== bHas) return aHas ? -1 : 1;
    if (aHas && bHas && a.at !== b.at) return (b.at ?? 0) - (a.at ?? 0);
    return a.surah - b.surah || a.ayah - b.ayah;
  });
}
