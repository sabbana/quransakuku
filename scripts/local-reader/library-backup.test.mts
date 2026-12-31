import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type LibraryBackup,
  backupChoiceKey,
  backupResolution,
  compareBackup,
  parseLibraryBackup,
  planBackupImport,
} from "./library-backup.mts";
import { importBookmarks, mergeHistory } from "./storage.mts";

const edition = "synth-uthmani";
const ids = ["synth-uthmani:1:1", "synth-uthmani:1:2"];
const sampleBackup: LibraryBackup = {
  format: "quran-saku-local-library",
  version: 1,
  edition,
  bookmarks: [{ id: ids[0] }, { id: ids[1], at: 100 }],
  notes: [{ id: ids[0], text: "Catatan sintetis\n<b>teks biasa</b>" }],
  history: [{ id: ids[1], mode: "verse", at: 200 }],
};

test("backup parsing preserves notes, optional dates and visit mode", () => {
  assert.deepEqual(parseLibraryBackup(JSON.stringify(sampleBackup), edition, ids), sampleBackup);
});

test("invalid backup payloads are rejected before preview or write", () => {
  assert.throws(() => parseLibraryBackup("{", edition, ids), /bukan JSON/);
  for (const [patch, expected] of [
    [{ format: "quran-saku-dummy-library" }, /format atau versi/i],
    [{ version: 2 }, /format atau versi/i],
    [{ edition: "other" }, /edisi/i],
    [{ bookmarks: [{ id: "other:1:1" }] }, /tidak dikenal/],
    [{ bookmarks: [{ id: ids[0] }, { id: ids[0] }] }, /duplikat/],
    [{ notes: [{ id: ids[0], text: "x".repeat(2001) }] }, /isi catatan/i],
    [{ notes: [{ id: ids[0], text: "   " }] }, /isi catatan/i],
    [{ history: [{ id: ids[0], at: -1, mode: "verse" }] }, /stempel waktu/i],
    [{ history: [{ id: ids[0], at: 200, mode: "unknown" }] }, /mode baca/i],
  ] as const) {
    assert.throws(
      () => parseLibraryBackup(JSON.stringify({ ...sampleBackup, ...patch }), edition, ids),
      expected,
    );
  }
});

test("compareBackup distinguishes new, identical, conflict and unavailable records without mutation", () => {
  const local = {
    bookmarks: [{ id: ids[0] }],
    notes: [{ id: ids[0], text: "Catatan lokal" }],
    history: [{ id: ids[1], mode: "page" as const, at: 100 }],
  };
  const before = JSON.stringify(local);
  const preview = compareBackup(sampleBackup, local);
  assert.deepEqual(preview.bookmarks.map(({ action }) => action), ["same", "add"]);
  assert.equal(preview.notes[0].action, "keep-local");
  assert.equal(preview.history[0].action, "use-backup");
  assert.equal(compareBackup(sampleBackup, { ...local, notes: null }).notes[0].action, "unavailable");
  assert.equal(JSON.stringify(local), before);
});

test("per-item conflict choices control import plan and retention counts without double-counting", () => {
  const localHistory = Array.from({ length: 30 }, (_, index) => ({
    id: `synth-uthmani:3:${index + 1}`,
    at: 300 - index,
    mode: "page" as const,
  }));
  const incoming: LibraryBackup = {
    format: "quran-saku-local-library",
    version: 1,
    edition,
    bookmarks: [{ id: ids[0], at: 150 }],
    notes: [{ id: ids[0], text: "Catatan cadangan", at: 250 }],
    history: [
      { id: localHistory[0].id, mode: "verse", at: 10 },
      { id: "synth-uthmani:2:1", mode: "page", at: 50 },
    ],
  };
  const local = {
    bookmarks: [{ id: ids[0], at: 100 }],
    notes: [{ id: ids[0], text: "Catatan lokal", at: 200 }],
    history: localHistory,
  };
  const preview = compareBackup(incoming, local);
  assert.equal(backupResolution(new Map(), "bookmarks", preview.bookmarks[0]), "local");
  assert.equal(preview.history[1].action, "excluded");
  assert.equal(planBackupImport(preview, new Map()).excludedHistory, 1);
  assert.equal(planBackupImport(preview, new Map()).droppedHistory, 0);

  const overrides = new Map([
    [backupChoiceKey("bookmarks", ids[0]), "backup" as const],
    [backupChoiceKey("notes", ids[0]), "backup" as const],
    [backupChoiceKey("history", localHistory[0].id), "backup" as const],
  ]);
  const plan = planBackupImport(preview, overrides);
  assert.deepEqual(plan.bookmarks.map(({ incoming: { id } }) => id), [ids[0]]);
  assert.deepEqual(plan.notes.map(({ incoming: { id } }) => id), [ids[0]]);
  assert.equal(plan.excludedHistory, 0);
  assert.equal(plan.droppedHistory, 1);
  assert.equal(plan.keptHistory.has("synth-uthmani:2:1"), true);
  assert.equal(plan.keptHistory.has(localHistory[0].id), false);
  assert.deepEqual(
    mergeHistory(
      [{ id: ids[0], mode: "page", at: 300 }],
      [{ id: ids[0], mode: "verse", at: 10 }],
      new Set([ids[0]]),
    ),
    [{ id: ids[0], mode: "verse", at: 10 }],
  );
});

test("importBookmarks validates all expected values before writing any override", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  data.set(`quran-saku:local-bookmark:${ids[0]}`, "saved-at:100");
  data.set(`quran-saku:local-bookmark:${ids[1]}`, "saved-at:250");

  assert.throws(
    () => importBookmarks(
      [{ id: ids[0], at: 500 }, { id: ids[1], at: 600 }],
      storage,
      new Map([[ids[0], { at: 100 }], [ids[1], { at: 200 }]]),
    ),
    /Bookmark changed after preview/,
  );
  assert.equal(data.get(`quran-saku:local-bookmark:${ids[0]}`), "saved-at:100");
  assert.equal(data.get(`quran-saku:local-bookmark:${ids[1]}`), "saved-at:250");

  importBookmarks(
    [{ id: ids[0], at: 500 }, { id: ids[1] }],
    storage,
    new Map([[ids[0], { at: 100 }], [ids[1], { at: 250 }]]),
  );
  assert.equal(data.get(`quran-saku:local-bookmark:${ids[0]}`), "saved-at:500");
  assert.equal(data.get(`quran-saku:local-bookmark:${ids[1]}`), "1");
});
