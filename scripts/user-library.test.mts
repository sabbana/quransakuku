import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  MAX_HISTORY_ITEMS,
  MAX_NOTE_LENGTH,
  type UserLibrarySnapshot,
  applyLibraryImport,
  deleteNoteItem,
  emptyLibrarySnapshot,
  filterAndSortLibraryItems,
  getLastReadEntry,
  makeVerseKey,
  parseLibraryBackup,
  parseUserLibrary,
  parseVerseKey,
  planLibraryImport,
  recordHistoryItem,
  serializeLibraryBackup,
  toUnifiedItems,
  toggleBookmarkItem,
  upsertNoteItem,
} from "../app/lib/user-library.ts";

test("makeVerseKey and parseVerseKey validate canonical surah:ayah keys", () => {
  assert.equal(makeVerseKey(2, 255), "2:255");
  assert.deepEqual(parseVerseKey("21:33"), { surah: 21, ayah: 33 });
  assert.equal(parseVerseKey("0:1"), null);
  assert.equal(parseVerseKey("115:1"), null);
  assert.equal(parseVerseKey("2:0"), null);
  assert.equal(parseVerseKey("invalid"), null);
});

test("bookmarks toggle, notes validate length and delete cleanly, history caps at 30", () => {
  const b1 = toggleBookmarkItem([], { surah: 2, ayah: 255, surahName: "Al-Baqarah" }, 100);
  assert.equal(b1.added, true);
  assert.equal(b1.next.length, 1);
  const b2 = toggleBookmarkItem(b1.next, { surah: 2, ayah: 255, surahName: "Al-Baqarah" }, 200);
  assert.equal(b2.added, false);
  assert.equal(b2.next.length, 0);

  assert.equal(upsertNoteItem([], { surah: 1, ayah: 1, surahName: "Al-Fatihah", text: "   " }).ok, false);
  assert.equal(
    upsertNoteItem([], {
      surah: 1,
      ayah: 1,
      surahName: "Al-Fatihah",
      text: "a".repeat(MAX_NOTE_LENGTH + 1),
    }).ok,
    false,
  );
  const n1 = upsertNoteItem([], { surah: 1, ayah: 1, surahName: "Al-Fatihah", text: "  Catatan awal  " }, 10);
  assert.equal(n1.ok, true);
  if (n1.ok) {
    assert.equal(n1.next[0].text, "Catatan awal");
    assert.equal(deleteNoteItem(n1.next, "1:1").length, 0);
  }

  let history = emptyLibrarySnapshot().history;
  for (let i = 1; i <= 35; i += 1) {
    history = recordHistoryItem(history, { surah: 2, ayah: i, surahName: "Al-Baqarah", mode: "read" }, i * 10);
  }
  assert.equal(history.length, MAX_HISTORY_ITEMS);
  assert.equal(history[0].id, "2:35");

  // Revisiting an older item moves it to the front without duplicating
  history = recordHistoryItem(history, { surah: 2, ayah: 10, surahName: "Al-Baqarah", mode: "learn" }, 999);
  assert.equal(history.length, MAX_HISTORY_ITEMS);
  assert.equal(history[0].id, "2:10");
  assert.equal(history[0].mode, "learn");
});

test("filterAndSortLibraryItems supports search, category filter and numeric surah sort", () => {
  const snapshot: UserLibrarySnapshot = {
    bookmarks: [{ id: "21:33", surah: 21, ayah: 33, surahName: "Al-Anbiya", at: 100 }],
    notes: [{ id: "2:255", surah: 2, ayah: 255, surahName: "Al-Baqarah", text: "Refleksi Kursi", at: 300 }],
    history: [{ id: "1:1", surah: 1, ayah: 1, surahName: "Al-Fatihah", mode: "read", at: 200 }],
  };
  const items = toUnifiedItems(snapshot);

  assert.deepEqual(
    filterAndSortLibraryItems(items, "", "all", "newest").map((i) => i.id),
    ["2:255", "1:1", "21:33"],
  );
  assert.deepEqual(
    filterAndSortLibraryItems(items, "", "all", "surah").map((i) => i.id),
    ["1:1", "2:255", "21:33"],
  );
  assert.deepEqual(
    filterAndSortLibraryItems(items, "kursi", "note", "newest").map((i) => i.id),
    ["2:255"],
  );
  assert.equal(filterAndSortLibraryItems(items, "kursi", "bookmark", "newest").length, 0);
});

test("backup serialization, strict parsing and conflict-aware merge work without double-counting", () => {
  const local: UserLibrarySnapshot = {
    bookmarks: [{ id: "1:1", surah: 1, ayah: 1, surahName: "Al-Fatihah", at: 100 }],
    notes: [{ id: "2:255", surah: 2, ayah: 255, surahName: "Al-Baqarah", text: "Lokal", at: 100 }],
    history: Array.from({ length: 30 }, (_, idx) => ({
      id: `2:${idx + 1}`,
      surah: 2,
      ayah: idx + 1,
      surahName: "Al-Baqarah",
      mode: "read" as const,
      at: 1000 + idx,
    })),
  };

  const incoming = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: "2027-01-01T00:00:00Z",
    bookmarks: [
      { id: "1:1", surah: 1, ayah: 1, surahName: "Al-Fatihah", at: 100 }, // same
      { id: "36:1", surah: 36, ayah: 1, surahName: "Yasin", at: 500 }, // add
    ],
    notes: [
      { id: "2:255", surah: 2, ayah: 255, surahName: "Al-Baqarah", text: "Cadangan", at: 200 }, // conflict
    ],
    history: [
      // Too old to enter top-30 cap
      { id: "114:1", surah: 114, ayah: 1, surahName: "An-Nas", mode: "read" as const, at: 10 },
      // New enough to enter top-30 cap
      { id: "21:33", surah: 21, ayah: 33, surahName: "Al-Anbiya", mode: "watch" as const, at: 5000 },
    ],
  };

  const parsed = parseLibraryBackup(JSON.stringify(incoming));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const plan = planLibraryImport(local, parsed.payload);
  assert.equal(plan.counts.add, 2); // 36:1 bookmark + 21:33 history
  assert.equal(plan.counts.same, 1); // 1:1 bookmark
  assert.equal(plan.counts.conflict, 1); // 2:255 note
  assert.equal(plan.counts.excludedHistory, 1); // 114:1 outside top 30
  assert.equal(plan.counts.keptHistory, MAX_HISTORY_ITEMS);

  // Default choice keeps local note
  const mergedLocal = applyLibraryImport(local, plan, new Map());
  assert.equal(mergedLocal.notes.find((n) => n.id === "2:255")?.text, "Lokal");
  assert.ok(mergedLocal.bookmarks.some((b) => b.id === "36:1"));
  assert.equal(mergedLocal.history[0].id, "21:33");
  assert.equal(mergedLocal.history.length, MAX_HISTORY_ITEMS);

  // Explicit choice adopts backup note
  const mergedBackup = applyLibraryImport(local, plan, new Map([["note:2:255", "backup"]]));
  assert.equal(mergedBackup.notes.find((n) => n.id === "2:255")?.text, "Cadangan");

  // Round-trip & invalid backup rejections
  const exported = serializeLibraryBackup(mergedBackup);
  assert.equal(parseLibraryBackup(exported).ok, true);
  assert.equal(parseLibraryBackup("{bad").ok, false);
  assert.equal(parseLibraryBackup(JSON.stringify({ format: "wrong", version: 1 })).ok, false);
  assert.equal(parseUserLibrary("corrupt").bookmarks.length, 0);
});

test("getLastReadEntry returns null when empty and newest history record otherwise", () => {
  assert.equal(getLastReadEntry(emptyLibrarySnapshot()), null);
  const snap: UserLibrarySnapshot = {
    bookmarks: [],
    notes: [],
    history: [
      { id: "1:1", surah: 1, ayah: 1, surahName: "Al-Fatihah", mode: "read", at: 100 },
      { id: "21:33", surah: 21, ayah: 33, surahName: "Al-Anbiya", mode: "watch", at: 500 },
      { id: "55:19", surah: 55, ayah: 19, surahName: "Ar-Rahman", mode: "learn", at: 300 },
    ],
  };
  assert.equal(getLastReadEntry(snap)?.id, "21:33");
  assert.equal(getLastReadEntry(snap)?.mode, "watch");
});
