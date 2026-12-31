import type { DummyPack } from "../pre-f02/pack.mts";

export type Mode = "page" | "verse";
export type Partition = "page" | "juz";

export function readerEntries(pack: DummyPack) {
  return pack.records.map((record) => {
    const reference = `${record.surah}:${record.ayah}`;
    return {
      id: `${pack.edition}:${reference}`,
      surah: record.surah,
      ayah: record.ayah,
      reference,
      text: record.text,
      note: record.reference,
      ...pack.navigation[reference],
    };
  });
}

type Entry = ReturnType<typeof readerEntries>[number];
type ReaderTarget = { id: string; mode?: Mode; note?: boolean };

export function readerLink({ id, mode, note }: ReaderTarget): string {
  const fragment = new URLSearchParams({ entri: id });
  if (mode) fragment.set("mode", mode);
  if (note) fragment.set("buka", "catatan");
  return `/#${fragment}`;
}

export function readerTarget(entries: Entry[], fragment: string): { entry: Entry; mode?: Mode; note: boolean } | undefined {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const entry = entries.find(({ id }) => id === params.get("entri"));
  if (!entry) return undefined;
  const mode = params.get("mode");
  return {
    entry,
    mode: mode === "verse" || mode === "page" ? mode : undefined,
    note: params.get("buka") === "catatan",
  };
}

export function searchDummySurahs(entries: Entry[], query: string) {
  const term = query.trim().toLocaleLowerCase("id").replace(/\s+/g, " ");
  const number = /^\d+$/.test(term) ? Number(term) : undefined;
  return entries
    .filter((entry) => entry.ayah === 1)
    .map((entry) => ({ id: entry.id, number: entry.surah, name: `Surah Dummy ${entry.surah}` }))
    .filter((surah) => number === undefined
      ? surah.name.toLocaleLowerCase("id").includes(term)
      : surah.number === number);
}

export function savedReaderPosition(entries: Entry[], raw: string | null) {
  if (raw === null) return undefined;
  try {
    const saved = JSON.parse(raw);
    if (!saved || (saved.mode !== "page" && saved.mode !== "verse")) return undefined;
    const entry = entries.find((candidate) => candidate.id === saved.activeId);
    if (entry) return { activeId: entry.id, mode: saved.mode as Mode };
  } catch {
    return undefined;
  }
}

export function partitionStart(entries: Entry[], partition: Partition, number: number) {
  return entries.find((entry) => entry[partition] === number);
}

export function readerView(entries: Entry[], activeId: string, mode: Mode) {
  const index = entries.findIndex((entry) => entry.id === activeId);
  const active = entries[index];
  if (!active) throw new Error("Posisi baca tidak ditemukan.");

  const visible = mode === "page" ? entries.filter((entry) => entry.page === active.page) : [active];
  const previous = mode === "page" ? partitionStart(entries, "page", active.page - 1) : entries[index - 1];
  const next = mode === "page" ? partitionStart(entries, "page", active.page + 1) : entries[index + 1];

  return { active, visible, previous, next };
}
