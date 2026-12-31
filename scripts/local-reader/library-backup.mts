import {
  type Visit,
  bookmarkSavedAt,
  historyLimit,
  importBookmarks,
  importHistory,
  importNotes,
  listBookmarkedIds,
  maxNoteLength,
  mergeHistory,
  readHistory,
  readNotes,
} from "./storage.mts";

const format = "quran-saku-local-library";
const version = 1;
export const backupMaxBytes = 1024 * 1024;

type BookmarkBackup = { id: string; at?: number };
type NoteBackup = BookmarkBackup & { text: string };

export type LibraryBackup = {
  format: typeof format;
  version: typeof version;
  edition: string;
  bookmarks: BookmarkBackup[];
  notes: NoteBackup[];
  history: Visit[];
};

export type LocalCollections = {
  bookmarks: BookmarkBackup[] | null;
  notes: NoteBackup[] | null;
  history: Visit[] | null;
};

export type PreviewAction = "add" | "same" | "keep-local" | "use-backup" | "excluded" | "unavailable";
export type PreviewItem<T> = { incoming: T; local?: T; action: PreviewAction };
export type BackupCollection = "bookmarks" | "notes" | "history";
export type BackupResolution = "local" | "backup";
export type BackupChoices = ReadonlyMap<string, BackupResolution>;

export const backupChoiceKey = (collection: BackupCollection, id: string) => `${collection}:${id}`;
export const isBackupConflict = (action: PreviewAction) => action === "keep-local" || action === "use-backup";

export function backupResolution(
  choices: BackupChoices,
  collection: BackupCollection,
  item: PreviewItem<BookmarkBackup>,
): BackupResolution {
  return choices.get(backupChoiceKey(collection, item.incoming.id)) ??
    (item.action === "use-backup" ? "backup" : "local");
}

function compareCollection<T extends BookmarkBackup>(
  incoming: T[],
  local: T[] | null,
  decide: (item: T, existing: T | undefined) => PreviewAction,
): PreviewItem<T>[] {
  const byId = new Map(local?.map((item) => [item.id, item]));
  return incoming.map((item) => {
    const existing = byId.get(item.id);
    return { incoming: item, local: existing, action: local === null ? "unavailable" : decide(item, existing) };
  });
}

export function compareBackup(backup: LibraryBackup, local: LocalCollections) {
  const merged = mergeHistory(local.history ?? [], backup.history);
  const kept = new Set(merged.map(({ id }) => id));
  return {
    bookmarks: compareCollection(backup.bookmarks, local.bookmarks, (item, existing) =>
      !existing ? "add" : item.at === existing.at ? "same" : "keep-local"),
    notes: compareCollection(backup.notes, local.notes, (item, existing) =>
      !existing ? "add" : item.text === existing.text && item.at === existing.at ? "same" : "keep-local"),
    history: compareCollection(backup.history, local.history, (visit, existing) => {
      if (!existing) return kept.has(visit.id) ? "add" : "excluded";
      if (visit.at === existing.at && visit.mode === existing.mode) return "same";
      return visit.at > existing.at ? "use-backup" : "keep-local";
    }),
    localHistory: local.history ?? [],
    droppedHistory: (local.history ?? []).filter(({ id }) => !kept.has(id)).map(({ id }) => id),
  };
}

export type BackupPreview = ReturnType<typeof compareBackup>;

function selectedItems<T extends BookmarkBackup>(
  items: PreviewItem<T>[],
  collection: BackupCollection,
  choices: BackupChoices,
): PreviewItem<T>[] {
  return items.filter((item) =>
    item.action === "add" ||
    item.action === "excluded" ||
    (isBackupConflict(item.action) && backupResolution(choices, collection, item) === "backup"),
  );
}

export function planBackupImport(preview: BackupPreview, choices: BackupChoices) {
  const history = selectedItems(preview.history, "history", choices);
  const replace = new Set(history.filter(({ local }) => local !== undefined).map(({ incoming }) => incoming.id));
  const merged = mergeHistory(preview.localHistory, history.map(({ incoming }) => incoming), replace);
  const kept = new Set(merged.map(({ id }) => id));
  return {
    bookmarks: selectedItems(preview.bookmarks, "bookmarks", choices),
    notes: selectedItems(preview.notes, "notes", choices),
    history,
    replace,
    keptHistory: kept,
    excludedHistory: history.filter(({ local, incoming }) => local === undefined && !kept.has(incoming.id)).length,
    droppedHistory: preview.localHistory.filter(({ id }) => !kept.has(id)).length,
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Struktur cadangan JSON tidak valid.");
  }
  return value as Record<string, unknown>;
}

function asTime(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0 || value > 8.64e15) {
    throw new Error("Stempel waktu cadangan tidak valid.");
  }
  return value;
}

function readItems<T>(
  value: unknown,
  validIds: Set<string>,
  reader: (item: Record<string, unknown>, id: string) => T,
  limit = validIds.size,
): T[] {
  if (!Array.isArray(value) || value.length > limit) {
    throw new Error("Daftar koleksi cadangan tidak valid.");
  }
  const seen = new Set<string>();
  return value.map((entry) => {
    const item = asRecord(entry);
    const { id } = item;
    if (typeof id !== "string" || !validIds.has(id) || seen.has(id)) {
      throw new Error("Cadangan memuat entri yang tidak dikenal atau duplikat.");
    }
    seen.add(id);
    return reader(item, id);
  });
}

export function parseLibraryBackup(raw: string, edition: string, ids: string[]): LibraryBackup {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Berkas cadangan bukan JSON yang valid.");
  }
  const backup = asRecord(value);
  if (backup.format !== format || backup.version !== version) {
    throw new Error("Format atau versi cadangan Perpustakaan lokal tidak didukung.");
  }
  if (backup.edition !== edition) {
    throw new Error("Edisi cadangan tidak cocok dengan korpus Tanzil ini.");
  }
  const validIds = new Set(ids);
  const readDated = (item: Record<string, unknown>, id: string): BookmarkBackup =>
    item.at === undefined ? { id } : { id, at: asTime(item.at) };

  return {
    format,
    version,
    edition,
    bookmarks: readItems(backup.bookmarks, validIds, readDated),
    notes: readItems(backup.notes, validIds, (item, id) => {
      const { text } = item;
      if (typeof text !== "string" || text.length > maxNoteLength || !text.trim()) {
        throw new Error("Isi catatan dalam cadangan tidak valid.");
      }
      return { ...readDated(item, id), text };
    }),
    history: readItems(
      backup.history,
      validIds,
      (item, id) => {
        const { mode } = item;
        if (mode !== "page" && mode !== "verse") {
          throw new Error("Mode baca cadangan tidak valid.");
        }
        return { id, mode, at: asTime(item.at) };
      },
      Math.min(historyLimit, validIds.size),
    ),
  };
}

function readLocalBookmarks(ids: string[]): BookmarkBackup[] {
  return listBookmarkedIds(ids, localStorage).map(({ id }) => ({
    id,
    at: bookmarkSavedAt(id, localStorage),
  }));
}

async function readLocalNotes(ids: string[]): Promise<NoteBackup[]> {
  return Array.from(await readNotes(ids), ([id, note]) => ({ id, ...note }));
}

export async function previewLibraryBackup(backup: LibraryBackup): Promise<BackupPreview> {
  const [bookmarks, notes, history] = await Promise.all([
    Promise.resolve().then(() => readLocalBookmarks(backup.bookmarks.map(({ id }) => id))).catch(() => null),
    backup.notes.length ? readLocalNotes(backup.notes.map(({ id }) => id)).catch(() => null) : [],
    backup.history.length ? readHistory(backup.edition).catch(() => null) : [],
  ]);
  return compareBackup(backup, { bookmarks, notes, history });
}

export async function exportLibraryBackup(edition: string, ids: string[]): Promise<string> {
  const bookmarks = readLocalBookmarks(ids);
  const [notes, history] = await Promise.all([readLocalNotes(ids), readHistory(edition)]);
  const allowed = new Set(ids);
  const payload = {
    format,
    version,
    edition,
    bookmarks,
    notes,
    history: history.filter(({ id }) => allowed.has(id)),
  };
  return JSON.stringify(parseLibraryBackup(JSON.stringify(payload), edition, ids), null, 2);
}

export async function restoreLibraryBackup(
  edition: string,
  preview: BackupPreview,
  choices: BackupChoices,
): Promise<string[]> {
  const plan = planBackupImport(preview, choices);
  const tasks = [
    {
      label: "bookmark",
      review: preview.bookmarks,
      run: () => {
        if (plan.bookmarks.length) {
          importBookmarks(
            plan.bookmarks.map(({ incoming }) => incoming),
            localStorage,
            new Map(plan.bookmarks.map(({ incoming, local }) => [incoming.id, local])),
          );
        }
      },
    },
    {
      label: "catatan",
      review: preview.notes,
      run: () =>
        importNotes(
          plan.notes.map(({ incoming }) => incoming),
          new Map(plan.notes.map(({ incoming, local }) => [incoming.id, local])),
        ),
    },
    {
      label: "riwayat",
      review: preview.history,
      run: () =>
        plan.history.length
          ? importHistory(
              edition,
              plan.history.map(({ incoming }) => incoming),
              { expected: preview.localHistory, replace: plan.replace },
            )
          : undefined,
    },
  ];
  const results = await Promise.allSettled(tasks.map(async ({ run }) => run()));
  return tasks
    .filter(({ review }, index) => results[index].status === "rejected" || review.some(({ action }) => action === "unavailable"))
    .map(({ label }) => label);
}
