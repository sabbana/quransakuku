import type { ReaderExperienceMode } from "./equran.ts";

export const USER_LIBRARY_STORAGE_KEY = "quran-saku:user-library:v1";
export const BACKUP_FORMAT = "quran-saku-user-library";
export const BACKUP_VERSION = 1;
export const MAX_NOTE_LENGTH = 2000;
export const MAX_HISTORY_ITEMS = 30;
export const MAX_BACKUP_BYTES = 1_048_576; // 1 MB

export type BookmarkRecord = {
  id: string;
  surah: number;
  ayah: number;
  surahName: string;
  at: number;
};

export type NoteRecord = {
  id: string;
  surah: number;
  ayah: number;
  surahName: string;
  text: string;
  at: number;
};

export type HistoryRecord = {
  id: string;
  surah: number;
  ayah: number;
  surahName: string;
  mode: ReaderExperienceMode;
  at: number;
};

export type UserLibrarySnapshot = {
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  history: HistoryRecord[];
};

export type LibraryKind = "bookmark" | "note" | "history";
export type LibraryFilter = "all" | LibraryKind;
export type LibrarySort = "newest" | "surah";
export type ConflictChoice = "local" | "backup";

export type UnifiedLibraryItem = {
  key: string; // `${kind}:${id}`
  kind: LibraryKind;
  id: string;
  surah: number;
  ayah: number;
  surahName: string;
  at: number;
  text?: string;
  mode?: ReaderExperienceMode;
};

export type BackupPayload = {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  history: HistoryRecord[];
};

export type PlanItem<T> = {
  key: string; // `${kind}:${id}`
  kind: LibraryKind;
  id: string;
  status: "add" | "same" | "conflict" | "excluded";
  local?: T;
  backup: T;
};

export type ImportPlan = {
  bookmarks: PlanItem<BookmarkRecord>[];
  notes: PlanItem<NoteRecord>[];
  history: PlanItem<HistoryRecord>[];
  counts: {
    add: number;
    same: number;
    conflict: number;
    excludedHistory: number;
    keptHistory: number;
  };
};

const VALID_MODES = new Set<string>(["read", "watch", "learn"]);
const VERSE_KEY_PATTERN = /^(\d{1,3}):(\d{1,3})$/;

export function emptyLibrarySnapshot(): UserLibrarySnapshot {
  return { bookmarks: [], notes: [], history: [] };
}

export function makeVerseKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`;
}

export function parseVerseKey(id: string): { surah: number; ayah: number } | null {
  const match = id.match(VERSE_KEY_PATTERN);
  if (!match) return null;
  const surah = Number.parseInt(match[1], 10);
  const ayah = Number.parseInt(match[2], 10);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1) {
    return null;
  }
  return { surah, ayah };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidTimestamp(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function parseBookmark(raw: unknown): BookmarkRecord | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  const parsed = parseVerseKey(raw.id);
  if (!parsed || typeof raw.surahName !== "string" || !isValidTimestamp(raw.at)) return null;
  return {
    id: makeVerseKey(parsed.surah, parsed.ayah),
    surah: parsed.surah,
    ayah: parsed.ayah,
    surahName: raw.surahName.trim() || `Surah ${parsed.surah}`,
    at: raw.at,
  };
}

function parseNote(raw: unknown): NoteRecord | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  const parsed = parseVerseKey(raw.id);
  if (!parsed || typeof raw.surahName !== "string" || typeof raw.text !== "string" || !isValidTimestamp(raw.at)) {
    return null;
  }
  const text = raw.text.trim();
  if (!text || Array.from(text).length > MAX_NOTE_LENGTH) return null;
  return {
    id: makeVerseKey(parsed.surah, parsed.ayah),
    surah: parsed.surah,
    ayah: parsed.ayah,
    surahName: raw.surahName.trim() || `Surah ${parsed.surah}`,
    text,
    at: raw.at,
  };
}

function parseHistory(raw: unknown): HistoryRecord | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  const parsed = parseVerseKey(raw.id);
  if (
    !parsed ||
    typeof raw.surahName !== "string" ||
    typeof raw.mode !== "string" ||
    !VALID_MODES.has(raw.mode) ||
    !isValidTimestamp(raw.at)
  ) {
    return null;
  }
  return {
    id: makeVerseKey(parsed.surah, parsed.ayah),
    surah: parsed.surah,
    ayah: parsed.ayah,
    surahName: raw.surahName.trim() || `Surah ${parsed.surah}`,
    mode: raw.mode as ReaderExperienceMode,
    at: raw.at,
  };
}

export function validateNoteText(raw: string): { ok: true; text: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: "Catatan tidak boleh kosong." };
  if (Array.from(trimmed).length > MAX_NOTE_LENGTH) {
    return { ok: false, error: `Catatan maksimal ${MAX_NOTE_LENGTH} karakter.` };
  }
  return { ok: true, text: trimmed };
}

export function toggleBookmarkItem(
  list: readonly BookmarkRecord[],
  item: Omit<BookmarkRecord, "id" | "at">,
  at: number = Date.now(),
): { next: BookmarkRecord[]; added: boolean } {
  const id = makeVerseKey(item.surah, item.ayah);
  const exists = list.some((entry) => entry.id === id);
  if (exists) {
    return { next: list.filter((entry) => entry.id !== id), added: false };
  }
  return {
    next: [{ id, surah: item.surah, ayah: item.ayah, surahName: item.surahName, at }, ...list],
    added: true,
  };
}

export function upsertNoteItem(
  list: readonly NoteRecord[],
  item: Omit<NoteRecord, "id" | "at">,
  at: number = Date.now(),
): { ok: true; next: NoteRecord[] } | { ok: false; error: string } {
  const checked = validateNoteText(item.text);
  if (!checked.ok) return checked;
  const id = makeVerseKey(item.surah, item.ayah);
  const record: NoteRecord = {
    id,
    surah: item.surah,
    ayah: item.ayah,
    surahName: item.surahName,
    text: checked.text,
    at,
  };
  return {
    ok: true,
    next: [record, ...list.filter((entry) => entry.id !== id)],
  };
}

export function deleteNoteItem(list: readonly NoteRecord[], id: string): NoteRecord[] {
  return list.filter((entry) => entry.id !== id);
}

export function recordHistoryItem(
  list: readonly HistoryRecord[],
  item: Omit<HistoryRecord, "id" | "at">,
  at: number = Date.now(),
): HistoryRecord[] {
  const id = makeVerseKey(item.surah, item.ayah);
  const record: HistoryRecord = {
    id,
    surah: item.surah,
    ayah: item.ayah,
    surahName: item.surahName,
    mode: item.mode,
    at,
  };
  return [record, ...list.filter((entry) => entry.id !== id)].slice(0, MAX_HISTORY_ITEMS);
}

export function toUnifiedItems(snapshot: UserLibrarySnapshot): UnifiedLibraryItem[] {
  return [
    ...snapshot.bookmarks.map((item) => ({
      key: `bookmark:${item.id}`,
      kind: "bookmark" as const,
      id: item.id,
      surah: item.surah,
      ayah: item.ayah,
      surahName: item.surahName,
      at: item.at,
    })),
    ...snapshot.notes.map((item) => ({
      key: `note:${item.id}`,
      kind: "note" as const,
      id: item.id,
      surah: item.surah,
      ayah: item.ayah,
      surahName: item.surahName,
      at: item.at,
      text: item.text,
    })),
    ...snapshot.history.map((item) => ({
      key: `history:${item.id}`,
      kind: "history" as const,
      id: item.id,
      surah: item.surah,
      ayah: item.ayah,
      surahName: item.surahName,
      at: item.at,
      mode: item.mode,
    })),
  ];
}

export function filterAndSortLibraryItems(
  items: readonly UnifiedLibraryItem[],
  query: string,
  filter: LibraryFilter,
  order: LibrarySort,
): UnifiedLibraryItem[] {
  const term = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (filter !== "all" && item.kind !== filter) return false;
    if (!term) return true;
    return (
      item.id.includes(term) ||
      item.surahName.toLowerCase().includes(term) ||
      (item.text?.toLowerCase().includes(term) ?? false)
    );
  });
  return filtered.sort((a, b) => {
    if (order === "surah") {
      if (a.surah !== b.surah) return a.surah - b.surah;
      if (a.ayah !== b.ayah) return a.ayah - b.ayah;
      return b.at - a.at;
    }
    if (b.at !== a.at) return b.at - a.at;
    if (a.surah !== b.surah) return a.surah - b.surah;
    return a.ayah - b.ayah;
  });
}

export function parseUserLibrary(raw: string | null): UserLibrarySnapshot {
  if (!raw) return emptyLibrarySnapshot();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return emptyLibrarySnapshot();
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.map(parseBookmark).filter((x): x is BookmarkRecord => x !== null)
      : [];
    const notes = Array.isArray(parsed.notes)
      ? parsed.notes.map(parseNote).filter((x): x is NoteRecord => x !== null)
      : [];
    const history = Array.isArray(parsed.history)
      ? parsed.history
          .map(parseHistory)
          .filter((x): x is HistoryRecord => x !== null)
          .sort((a, b) => b.at - a.at)
          .slice(0, MAX_HISTORY_ITEMS)
      : [];
    return { bookmarks, notes, history };
  } catch {
    return emptyLibrarySnapshot();
  }
}

export function loadUserLibrary(storage: Pick<Storage, "getItem"> = localStorage): UserLibrarySnapshot {
  try {
    return parseUserLibrary(storage.getItem(USER_LIBRARY_STORAGE_KEY));
  } catch {
    return emptyLibrarySnapshot();
  }
}

export function getLastReadEntry(snapshot: UserLibrarySnapshot): HistoryRecord | null {
  if (snapshot.history.length === 0) return null;
  const [newest] = [...snapshot.history].sort((a, b) => b.at - a.at);
  return newest ?? null;
}

export function saveUserLibrary(
  snapshot: UserLibrarySnapshot,
  storage: Pick<Storage, "setItem"> = localStorage,
): boolean {
  try {
    storage.setItem(USER_LIBRARY_STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function snapshotSignature(snapshot: UserLibrarySnapshot): string {
  return JSON.stringify(snapshot);
}

export function serializeLibraryBackup(
  snapshot: UserLibrarySnapshot,
  exportedAt: string = new Date().toISOString(),
): string {
  const payload: BackupPayload = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt,
    bookmarks: snapshot.bookmarks,
    notes: snapshot.notes,
    history: snapshot.history,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseLibraryBackup(
  rawText: string,
): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  const byteSize = new TextEncoder().encode(rawText).byteLength;
  if (byteSize > MAX_BACKUP_BYTES) {
    return { ok: false, error: "Ukuran berkas cadangan melebihi batas 1 MB." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "Berkas bukan JSON yang valid." };
  }
  if (!isRecord(parsed) || parsed.format !== BACKUP_FORMAT || parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: "Format cadangan tidak dikenali (harus quran-saku-user-library v1)." };
  }
  if (!Array.isArray(parsed.bookmarks) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.history)) {
    return { ok: false, error: "Struktur koleksi di dalam cadangan tidak lengkap." };
  }

  const bookmarks: BookmarkRecord[] = [];
  const notes: NoteRecord[] = [];
  const history: HistoryRecord[] = [];
  const seenBookmarks = new Set<string>();
  const seenNotes = new Set<string>();
  const seenHistory = new Set<string>();

  for (const item of parsed.bookmarks) {
    const valid = parseBookmark(item);
    if (!valid || seenBookmarks.has(valid.id)) {
      return { ok: false, error: "Terdapat bookmark tidak valid atau duplikat di dalam cadangan." };
    }
    seenBookmarks.add(valid.id);
    bookmarks.push(valid);
  }
  for (const item of parsed.notes) {
    const valid = parseNote(item);
    if (!valid || seenNotes.has(valid.id)) {
      return { ok: false, error: "Terdapat catatan tidak valid atau duplikat di dalam cadangan." };
    }
    seenNotes.add(valid.id);
    notes.push(valid);
  }
  for (const item of parsed.history) {
    const valid = parseHistory(item);
    if (!valid || seenHistory.has(valid.id)) {
      return { ok: false, error: "Terdapat riwayat tidak valid atau duplikat di dalam cadangan." };
    }
    seenHistory.add(valid.id);
    history.push(valid);
  }

  return {
    ok: true,
    payload: {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "",
      bookmarks,
      notes,
      history,
    },
  };
}

export function planLibraryImport(
  local: UserLibrarySnapshot,
  incoming: BackupPayload,
  choices: ReadonlyMap<string, ConflictChoice> = new Map(),
): ImportPlan {
  const localBookmarks = new Map(local.bookmarks.map((item) => [item.id, item]));
  const localNotes = new Map(local.notes.map((item) => [item.id, item]));
  const localHistory = new Map(local.history.map((item) => [item.id, item]));

  let add = 0;
  let same = 0;
  let conflict = 0;

  const bookmarks: PlanItem<BookmarkRecord>[] = incoming.bookmarks.map((backup) => {
    const key = `bookmark:${backup.id}`;
    const existing = localBookmarks.get(backup.id);
    if (!existing) {
      add += 1;
      return { key, kind: "bookmark", id: backup.id, status: "add", backup };
    }
    if (existing.at === backup.at && existing.surahName === backup.surahName) {
      same += 1;
      return { key, kind: "bookmark", id: backup.id, status: "same", local: existing, backup };
    }
    conflict += 1;
    return { key, kind: "bookmark", id: backup.id, status: "conflict", local: existing, backup };
  });

  const notes: PlanItem<NoteRecord>[] = incoming.notes.map((backup) => {
    const key = `note:${backup.id}`;
    const existing = localNotes.get(backup.id);
    if (!existing) {
      add += 1;
      return { key, kind: "note", id: backup.id, status: "add", backup };
    }
    if (existing.text === backup.text) {
      same += 1;
      return { key, kind: "note", id: backup.id, status: "same", local: existing, backup };
    }
    conflict += 1;
    return { key, kind: "note", id: backup.id, status: "conflict", local: existing, backup };
  });

  // Compute merged history retention according to current conflict choices
  const candidateHistory = new Map(localHistory);
  const historyRows: Array<{
    key: string;
    id: string;
    local?: HistoryRecord;
    backup: HistoryRecord;
    baseStatus: "add" | "same" | "conflict";
  }> = [];

  for (const backup of incoming.history) {
    const key = `history:${backup.id}`;
    const existing = localHistory.get(backup.id);
    if (!existing) {
      candidateHistory.set(backup.id, backup);
      historyRows.push({ key, id: backup.id, backup, baseStatus: "add" });
    } else if (existing.mode === backup.mode && existing.at === backup.at) {
      historyRows.push({ key, id: backup.id, local: existing, backup, baseStatus: "same" });
    } else {
      const choice = choices.get(key) ?? "local";
      candidateHistory.set(backup.id, choice === "backup" ? backup : existing);
      historyRows.push({ key, id: backup.id, local: existing, backup, baseStatus: "conflict" });
    }
  }

  const keptIds = new Set(
    Array.from(candidateHistory.values())
      .sort((a, b) => b.at - a.at || a.surah - b.surah || a.ayah - b.ayah)
      .slice(0, MAX_HISTORY_ITEMS)
      .map((item) => item.id),
  );

  let excludedHistory = 0;
  const history: PlanItem<HistoryRecord>[] = historyRows.map((row) => {
    if (row.baseStatus === "conflict") {
      conflict += 1;
      return {
        key: row.key,
        kind: "history",
        id: row.id,
        status: "conflict",
        local: row.local,
        backup: row.backup,
      };
    }
    if (row.baseStatus === "same") {
      same += 1;
      return {
        key: row.key,
        kind: "history",
        id: row.id,
        status: "same",
        local: row.local,
        backup: row.backup,
      };
    }
    if (!keptIds.has(row.id)) {
      excludedHistory += 1;
      return { key: row.key, kind: "history", id: row.id, status: "excluded", backup: row.backup };
    }
    add += 1;
    return { key: row.key, kind: "history", id: row.id, status: "add", backup: row.backup };
  });

  return {
    bookmarks,
    notes,
    history,
    counts: {
      add,
      same,
      conflict,
      excludedHistory,
      keptHistory: keptIds.size,
    },
  };
}

export function applyLibraryImport(
  local: UserLibrarySnapshot,
  plan: ImportPlan,
  choices: ReadonlyMap<string, ConflictChoice> = new Map(),
): UserLibrarySnapshot {
  const bookmarksMap = new Map(local.bookmarks.map((item) => [item.id, item]));
  for (const row of plan.bookmarks) {
    if (row.status === "add") {
      bookmarksMap.set(row.id, row.backup);
    } else if (row.status === "conflict" && (choices.get(row.key) ?? "local") === "backup") {
      bookmarksMap.set(row.id, row.backup);
    }
  }

  const notesMap = new Map(local.notes.map((item) => [item.id, item]));
  for (const row of plan.notes) {
    if (row.status === "add") {
      notesMap.set(row.id, row.backup);
    } else if (row.status === "conflict" && (choices.get(row.key) ?? "local") === "backup") {
      notesMap.set(row.id, row.backup);
    }
  }

  const historyMap = new Map(local.history.map((item) => [item.id, item]));
  for (const row of plan.history) {
    if (row.status === "add") {
      historyMap.set(row.id, row.backup);
    } else if (row.status === "conflict" && (choices.get(row.key) ?? "local") === "backup") {
      historyMap.set(row.id, row.backup);
    }
  }

  const byNewest = <T extends { at: number; surah: number; ayah: number }>(a: T, b: T) =>
    b.at - a.at || a.surah - b.surah || a.ayah - b.ayah;

  return {
    bookmarks: Array.from(bookmarksMap.values()).sort(byNewest),
    notes: Array.from(notesMap.values()).sort(byNewest),
    history: Array.from(historyMap.values()).sort(byNewest).slice(0, MAX_HISTORY_ITEMS),
  };
}
