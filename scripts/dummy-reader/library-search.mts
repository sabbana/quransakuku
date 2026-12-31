type Kind = "bookmark" | "catatan" | "riwayat";
export type LibraryOrder = "newest" | "surah";

export type LibraryItem = {
  title: string;
  reference: string;
  surah: number;
  ayah: number;
  href: string;
  preview?: string;
  at?: number;
};

export function sortLibraryItems<T extends LibraryItem>(items: readonly T[], order: LibraryOrder): T[] {
  return items.toSorted((first, second) => {
    const surahOrder = first.surah - second.surah || first.ayah - second.ayah;
    if (order === "surah") return surahOrder;
    const firstTime = Number.isFinite(first.at) ? first.at ?? -1 : -1;
    const secondTime = Number.isFinite(second.at) ? second.at ?? -1 : -1;
    return secondTime - firstTime || surahOrder;
  });
}

export type LibraryCollection = {
  kind: Kind;
  label: string;
  items: LibraryItem[] | null;
};

function normalize(text: string): string {
  return text.normalize("NFKC").toLocaleLowerCase("id").trim().replace(/\s+/g, " ");
}

export function filterLibrary(collections: LibraryCollection[], query: string, kind: string) {
  const term = normalize(query);
  const reference = /^\d+\s*:\s*\d+$/.test(term) ? term.replace(/\s/g, "") : undefined;
  return collections
    .filter((collection) => kind === "all" || collection.kind === kind)
    .map((collection) => ({
      ...collection,
      items: term ? collection.items?.filter((item) => {
        if (reference) return item.reference === reference;
        const fields = [item.title, `surah dummy ${item.surah}`, `surah ${item.surah}`, item.preview ?? ""];
        return fields.some((field) => normalize(field).includes(term));
      }) ?? null : collection.items,
    }));
}
