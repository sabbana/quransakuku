import type { LocalPack, Mode } from "./navigation.mts";

export type PackManifest = {
  schemaVersion: number;
  purpose: string;
  edition: string;
  metadataEdition: string;
  counts: { surahs: number; ayat: number; juzs: number; pages: number };
  packFile: string;
  bytes: number;
  sha256: string;
};

export type BookmarkStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type NoteRecord = { text: string; at?: number };
export type Visit = { id: string; mode: Mode; at: number };

export const maxNoteLength = 2000;
export const historyLimit = 30;

const packDbName = "quran-saku-local-corpus";
const packStoreName = "packs";
const notesDbName = "quran-saku-local-notes";
const notesStoreName = "notes";
const historyDbName = "quran-saku-local-history";
const historyStoreName = "history";

export class NoteConflictError extends Error {}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

export async function verifyPackBytes(buffer: ArrayBuffer, manifest: PackManifest): Promise<LocalPack> {
  if (buffer.byteLength !== manifest.bytes) {
    throw new Error(`Ukuran paket tidak cocok (${buffer.byteLength} != ${manifest.bytes}).`);
  }
  const digest = bytesToHex(new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)));
  if (digest !== manifest.sha256) {
    throw new Error("Checksum SHA-256 paket tidak cocok.");
  }
  const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Format JSON paket tidak valid.");
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Isi paket tidak valid.");
  }
  const pack = parsed as LocalPack;
  if (pack.schemaVersion !== 1 || pack.edition !== manifest.edition || pack.metadataEdition !== manifest.metadataEdition) {
    throw new Error("Versi atau edisi paket tidak cocok dengan manifest.");
  }
  if (
    !Array.isArray(pack.suras) || pack.suras.length !== manifest.counts.surahs ||
    !Array.isArray(pack.verses) || pack.verses.length !== manifest.counts.ayat ||
    !Array.isArray(pack.juzs) || pack.juzs.length !== manifest.counts.juzs ||
    !Array.isArray(pack.pages) || pack.pages.length !== manifest.counts.pages
  ) {
    throw new Error("Jumlah surah, ayat, juz, atau halaman paket tidak cocok.");
  }
  return pack;
}

function openDatabase(name: string, storeName: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) {
        request.result.createObjectStore(storeName);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(`Tidak dapat membuka ${name}.`));
  });
}

export async function readSavedPack(): Promise<{ pack: LocalPack; manifest: PackManifest } | undefined> {
  const db = await openDatabase(packDbName, packStoreName);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(packStoreName, "readonly");
      const store = tx.objectStore(packStoreName);
      const packReq: IDBRequest<LocalPack | undefined> = store.get("active");
      const manifestReq: IDBRequest<PackManifest | undefined> = store.get("manifest");
      tx.oncomplete = () => {
        if (packReq.result && manifestReq.result) {
          resolve({ pack: packReq.result, manifest: manifestReq.result });
        } else {
          resolve(undefined);
        }
      };
      tx.onabort = () => reject(tx.error ?? new Error("Gagal membaca paket lokal."));
    });
  } finally {
    db.close();
  }
}

export async function saveVerifiedPack(pack: LocalPack, manifest: PackManifest): Promise<void> {
  const db = await openDatabase(packDbName, packStoreName);
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(packStoreName, "readwrite");
      const store = tx.objectStore(packStoreName);
      store.put(pack, "active");
      store.put(manifest, "manifest");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error("Penyimpanan paket dibatalkan."));
    });
  } finally {
    db.close();
  }
}

export async function downloadAndSavePack(
  packUrl: string,
  manifestUrl: string,
): Promise<{ pack: LocalPack; manifest: PackManifest }> {
  const manifestRes = await fetch(manifestUrl, { cache: "no-store" });
  if (!manifestRes.ok) throw new Error(`HTTP ${manifestRes.status}`);
  const manifest = (await manifestRes.json()) as PackManifest;

  const packRes = await fetch(packUrl, { cache: "no-store" });
  if (!packRes.ok) throw new Error(`HTTP ${packRes.status}`);
  const buffer = await packRes.arrayBuffer();
  const pack = await verifyPackBytes(buffer, manifest);
  await saveVerifiedPack(pack, manifest);
  return { pack, manifest };
}

const bookmarkKey = (id: string) => `quran-saku:local-bookmark:${id}`;

function parseSavedAt(raw: string | null): number | undefined {
  if (!raw?.startsWith("saved-at:")) return undefined;
  const value = Number(raw.slice("saved-at:".length));
  return Number.isSafeInteger(value) && value > 0 && value <= 8.64e15 ? value : undefined;
}

export function isBookmarked(id: string, storage: BookmarkStorage): boolean {
  const raw = storage.getItem(bookmarkKey(id));
  return raw === "1" || parseSavedAt(raw) !== undefined;
}

export function bookmarkSavedAt(id: string, storage: BookmarkStorage): number | undefined {
  return parseSavedAt(storage.getItem(bookmarkKey(id)));
}

export function toggleBookmark(id: string, storage: BookmarkStorage): boolean {
  if (isBookmarked(id, storage)) {
    storage.removeItem(bookmarkKey(id));
    return false;
  }
  storage.setItem(bookmarkKey(id), `saved-at:${Date.now()}`);
  return true;
}

export function listBookmarkedIds(ids: string[], storage: BookmarkStorage): { id: string; at?: number }[] {
  return ids
    .filter((id) => isBookmarked(id, storage))
    .map((id) => ({ id, at: bookmarkSavedAt(id, storage) }))
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
}

export function importBookmarks(
  bookmarks: { id: string; at?: number }[],
  storage: BookmarkStorage,
  expected?: ReadonlyMap<string, { at?: number } | undefined>,
): void {
  if (expected) {
    for (const { id } of bookmarks) {
      const current = storage.getItem(bookmarkKey(id));
      const previous = expected.get(id);
      if (previous
        ? !(current === "1" || parseSavedAt(current) !== undefined) || parseSavedAt(current) !== previous.at
        : current === "1" || parseSavedAt(current) !== undefined) {
        throw new Error("Bookmark changed after preview");
      }
    }
  }
  for (const { id, at } of bookmarks) {
    const current = storage.getItem(bookmarkKey(id));
    if (expected || !(current === "1" || parseSavedAt(current) !== undefined)) {
      storage.setItem(bookmarkKey(id), at === undefined ? "1" : `saved-at:${at}`);
    }
  }
}

function readNoteRecord(value: string | NoteRecord | undefined): NoteRecord | undefined {
  if (typeof value === "string") return { text: value };
  return typeof value?.text === "string" ? value : undefined;
}

export function validateNoteText(text: string): string {
  if (text.length > maxNoteLength) {
    throw new Error(`Catatan melebihi batas ${maxNoteLength} karakter.`);
  }
  return text.trim().length === 0 ? "" : text;
}

async function accessNote(
  id: string,
  change?: { previous: string | undefined; next: string | undefined },
): Promise<string | undefined> {
  const db = await openDatabase(notesDbName, notesStoreName);
  try {
    return await new Promise<string | undefined>((resolve, reject) => {
      const tx = db.transaction(notesStoreName, change ? "readwrite" : "readonly");
      const store = tx.objectStore(notesStoreName);
      const req: IDBRequest<string | NoteRecord | undefined> = store.get(id);
      let conflict = false;
      req.onsuccess = () => {
        if (!change) return;
        const current = readNoteRecord(req.result)?.text;
        if (current !== change.previous) {
          conflict = true;
          tx.abort();
          return;
        }
        if (change.next === undefined) {
          store.delete(id);
        } else {
          store.put({ text: change.next, at: Date.now() }, id);
        }
      };
      tx.oncomplete = () => resolve(change ? change.next : readNoteRecord(req.result)?.text);
      tx.onabort = () => reject(conflict ? new NoteConflictError() : tx.error ?? new Error("Transaksi catatan dibatalkan."));
    });
  } finally {
    db.close();
  }
}

export const readNote = (id: string) => accessNote(id);
export const writeNote = (id: string, previous: string | undefined, next: string | undefined) => {
  if (next !== undefined && next.length > maxNoteLength) {
    return Promise.reject(new Error(`Catatan melebihi batas ${maxNoteLength} karakter.`));
  }
  return accessNote(id, { previous, next });
};

export async function readNotes(ids: string[]): Promise<Map<string, NoteRecord>> {
  const db = await openDatabase(notesDbName, notesStoreName);
  try {
    return await new Promise((resolve, reject) => {
      const notes = new Map<string, NoteRecord>();
      const tx = db.transaction(notesStoreName, "readonly");
      const store = tx.objectStore(notesStoreName);
      for (const id of ids) {
        const req: IDBRequest<string | NoteRecord | undefined> = store.get(id);
        req.onsuccess = () => {
          const note = readNoteRecord(req.result);
          if (note) notes.set(id, note);
        };
      }
      tx.oncomplete = () => resolve(notes);
      tx.onabort = () => reject(tx.error ?? new Error("Gagal membaca daftar catatan."));
    });
  } finally {
    db.close();
  }
}

export async function importNotes(
  notes: (NoteRecord & { id: string })[],
  expected?: ReadonlyMap<string, NoteRecord | undefined>,
): Promise<void> {
  if (notes.length === 0) return;
  const db = await openDatabase(notesDbName, notesStoreName);
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(notesStoreName, "readwrite");
      const store = tx.objectStore(notesStoreName);
      for (const { id, text, at } of notes) {
        const req: IDBRequest<string | NoteRecord | undefined> = store.get(id);
        req.onsuccess = () => {
          if (!expected) {
            if (req.result === undefined) store.add({ text, at }, id);
            return;
          }
          const previous = expected.get(id);
          const current = readNoteRecord(req.result);
          if (previous
            ? current?.text !== previous.text || current?.at !== previous.at
            : req.result !== undefined) {
            tx.abort();
            return;
          }
          store.put({ text, at }, id);
        };
      }
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error("Transaksi impor catatan dibatalkan."));
    });
  } finally {
    db.close();
  }
}

export function addHistoryVisit(history: Visit[], visit: Visit): Visit[] {
  return [visit, ...history.filter((item) => item.id !== visit.id)].slice(0, historyLimit);
}

export function mergeHistory(local: Visit[], imported: Visit[], replace?: ReadonlySet<string>): Visit[] {
  const visits = new Map(local.map((visit) => [visit.id, visit]));
  for (const visit of imported) {
    const current = visits.get(visit.id);
    if (!current || replace?.has(visit.id) || current.at < visit.at) {
      visits.set(visit.id, visit);
    }
  }
  return Array.from(visits.values()).sort((first, second) => second.at - first.at).slice(0, historyLimit);
}

async function accessHistory(edition: string, update?: (history: Visit[]) => Visit[]): Promise<Visit[]> {
  const db = await openDatabase(historyDbName, historyStoreName);
  try {
    return await new Promise<Visit[]>((resolve, reject) => {
      const tx = db.transaction(historyStoreName, update ? "readwrite" : "readonly");
      const store = tx.objectStore(historyStoreName);
      const req: IDBRequest<Visit[] | undefined> = store.get(edition);
      let result: Visit[] = [];
      let failure: unknown;
      req.onsuccess = () => {
        result = Array.isArray(req.result) ? req.result : [];
        if (!update) return;
        try {
          result = update(result);
        } catch (error) {
          failure = error;
          tx.abort();
          return;
        }
        if (result.length) store.put(result, edition);
        else store.delete(edition);
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error("Transaksi riwayat dibatalkan."));
    });
  } finally {
    db.close();
  }
}

export const readHistory = (edition: string) => accessHistory(edition);
export const recordHistory = (edition: string, id: string, mode: Mode) =>
  accessHistory(edition, (history) => addHistoryVisit(history, { id, mode, at: Date.now() }));
export const clearHistory = (edition: string) => accessHistory(edition, () => []);
export const importHistory = (
  edition: string,
  visits: Visit[],
  options?: { expected: Visit[]; replace: ReadonlySet<string> },
) =>
  accessHistory(edition, (history) => {
    if (options && JSON.stringify(history) !== JSON.stringify(options.expected)) {
      throw new Error("History changed after preview");
    }
    return mergeHistory(history, visits, options?.replace);
  });
