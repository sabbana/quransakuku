export type Mode = "page" | "verse";

export type SurahInfo = {
  index: number;
  ayas: number;
  start: number;
  name: string;
  tname: string;
  ename: string;
  type: string;
};

export type Coordinate = { index: number; sura: number; aya: number };

export type LocalPack = {
  schemaVersion: number;
  purpose: string;
  publicReleaseApproved: boolean;
  edition: string;
  metadataEdition: string;
  attribution: {
    source: string;
    url: string;
    license: string;
    terms: string;
    textCopyright: string;
    metadataNotice: string;
  };
  suras: SurahInfo[];
  juzs: Coordinate[];
  pages: Coordinate[];
  verses: [number, number, string][];
};

export type Entry = {
  id: string;
  index: number;
  surah: number;
  ayah: number;
  page: number;
  juz: number;
  text: string;
};

export type NavigationIndex = {
  edition: string;
  entries: Entry[];
  byId: Map<string, Entry>;
  byPage: Map<number, Entry[]>;
  juzStarts: Map<number, Entry>;
  surahStarts: Map<number, Entry>;
  surasByNumber: Map<number, SurahInfo>;
  suras: SurahInfo[];
  pageCount: number;
  juzCount: number;
};

export function entryId(edition: string, surah: number, ayah: number): string {
  return `${edition}:${surah}:${ayah}`;
}

export function buildNavigationIndex(pack: LocalPack): NavigationIndex {
  const juzStartKeys = new Map(pack.juzs.map((item) => [`${item.sura}:${item.aya}`, item.index]));
  const pageStartKeys = new Map(pack.pages.map((item) => [`${item.sura}:${item.aya}`, item.index]));

  let currentJuz = 0;
  let currentPage = 0;
  const entries: Entry[] = [];
  const byId = new Map<string, Entry>();
  const byPage = new Map<number, Entry[]>();
  const juzStarts = new Map<number, Entry>();
  const surahStarts = new Map<number, Entry>();

  for (let i = 0; i < pack.verses.length; i++) {
    const [surah, ayah, text] = pack.verses[i];
    const coord = `${surah}:${ayah}`;
    const juzStart = juzStartKeys.get(coord);
    if (juzStart !== undefined) currentJuz = juzStart;
    const pageStart = pageStartKeys.get(coord);
    if (pageStart !== undefined) currentPage = pageStart;
    if (currentJuz === 0 || currentPage === 0) {
      throw new Error(`Missing page or juz mapping before ${coord}`);
    }

    const entry: Entry = {
      id: entryId(pack.edition, surah, ayah),
      index: i,
      surah,
      ayah,
      page: currentPage,
      juz: currentJuz,
      text,
    };
    entries.push(entry);
    byId.set(entry.id, entry);

    const list = byPage.get(currentPage);
    if (list) list.push(entry);
    else byPage.set(currentPage, [entry]);

    if (juzStart !== undefined) juzStarts.set(juzStart, entry);
    if (ayah === 1) surahStarts.set(surah, entry);
  }

  return {
    edition: pack.edition,
    entries,
    byId,
    byPage,
    juzStarts,
    surahStarts,
    surasByNumber: new Map(pack.suras.map((sura) => [sura.index, sura])),
    suras: pack.suras,
    pageCount: pack.pages.length,
    juzCount: pack.juzs.length,
  };
}

export function stepPage(index: NavigationIndex, current: Entry, delta: -1 | 1): Entry {
  const targetPage = Math.max(1, Math.min(index.pageCount, current.page + delta));
  if (targetPage === current.page) return current;
  return index.byPage.get(targetPage)?.[0] ?? current;
}

export function stepVerse(index: NavigationIndex, current: Entry, delta: -1 | 1): Entry {
  const targetIndex = Math.max(0, Math.min(index.entries.length - 1, current.index + delta));
  return index.entries[targetIndex];
}

function normalizeLatin(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function searchSurahs(suras: SurahInfo[], rawQuery: string): SurahInfo[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return suras;
  if (/^\d+$/.test(trimmed)) {
    const number = Number(trimmed);
    return suras.filter((sura) => sura.index === number);
  }
  const normalized = normalizeLatin(trimmed);
  return suras.filter((sura) => {
    if (sura.name.includes(trimmed)) return true;
    if (!normalized) return false;
    return normalizeLatin(sura.tname).includes(normalized) || normalizeLatin(sura.ename).includes(normalized);
  });
}

export type LastRead = { id: string; mode: Mode };

export function parseLastRead(raw: string | null, index: NavigationIndex): LastRead | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { id, mode } = value as { id?: unknown; mode?: unknown };
    if (typeof id !== "string" || (mode !== "page" && mode !== "verse")) return null;
    return index.byId.has(id) ? { id, mode } : null;
  } catch {
    return null;
  }
}

export function lastReadStorageKey(edition: string): string {
  return `quran-saku:local-reader:last-read:${edition}`;
}

export function readerLink(target: { id: string; mode?: Mode; note?: boolean }): string {
  const params = new URLSearchParams({ id: target.id });
  if (target.mode) params.set("mode", target.mode);
  if (target.note) params.set("note", "1");
  return `/#${params.toString()}`;
}

export function parseReaderLink(
  hash: string,
  index: NavigationIndex,
): { entry: Entry; mode?: Mode; openNote: boolean } | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const id = params.get("id");
  if (!id) return null;
  const entry = index.byId.get(id);
  if (!entry) return null;
  const rawMode = params.get("mode");
  const mode = rawMode === "page" || rawMode === "verse" ? rawMode : undefined;
  return { entry, mode, openNote: params.get("note") === "1" };
}

export type VerseJumpResult =
  | { ok: true; entry: Entry }
  | { ok: false; error: string };

export function parseVerseJump(raw: string, index: NavigationIndex): VerseJumpResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan surah:ayat, contoh 2:255." };
  }
  const match = trimmed.match(/^(\d+)(?:\s*[:.\s]\s*(\d+))?$/);
  if (!match) {
    return { ok: false, error: "Format tidak valid. Gunakan surah:ayat (contoh 2:255) atau nomor surah." };
  }
  const surahNumber = Number(match[1]);
  const surah = index.surasByNumber.get(surahNumber);
  if (!surah) {
    return { ok: false, error: `Surah ${surahNumber} tidak ditemukan (1–${index.suras.length}).` };
  }
  const ayahNumber = match[2] === undefined ? 1 : Number(match[2]);
  if (ayahNumber < 1 || ayahNumber > surah.ayas) {
    return {
      ok: false,
      error: `${surah.tname} hanya memiliki ${surah.ayas} ayat (1–${surah.ayas}).`,
    };
  }
  const entry = index.byId.get(entryId(index.edition, surahNumber, ayahNumber));
  if (!entry) {
    return { ok: false, error: `Ayat ${surahNumber}:${ayahNumber} tidak tersedia.` };
  }
  return { ok: true, entry };
}

/**
 * Display-only Basmala separator for ayah 1 of surahs 2..114 (except surah 9).
 * Leaves canonical entry.text untouched: basmala + " " + verse === entry.text.
 */
export function splitBasmalaForDisplay(
  entry: Entry,
  canonicalBasmala: string,
): { basmala: string | null; verse: string } {
  if (entry.ayah !== 1 || entry.surah === 1 || entry.surah === 9 || !canonicalBasmala) {
    return { basmala: null, verse: entry.text };
  }
  const shaddaVariant = `\u0628\u0651${canonicalBasmala.slice(1)}`;
  const prefix = entry.surah === 95 || entry.surah === 97 ? shaddaVariant : canonicalBasmala;
  if (entry.text.startsWith(`${prefix} `) && entry.text.length > prefix.length + 1) {
    return {
      basmala: prefix,
      verse: entry.text.slice(prefix.length + 1),
    };
  }
  return { basmala: null, verse: entry.text };
}
