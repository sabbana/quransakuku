import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeHistory } from "./history.mts";
import {
  type LibraryBackup, backupChoiceKey, backupResolution, compareBackup, parseLibraryBackup, planBackupImport,
} from "./library-backup.mts";

const edition = "dummy-edition";
const ids = ["dummy-edition:1:1", "dummy-edition:1:2"];
const backup = {
  format: "quran-saku-dummy-library", version: 1, edition,
  bookmarks: [{ id: ids[0] }, { id: ids[1], at: 100 }],
  notes: [{ id: ids[0], text: "Catatan dummy\n<b>teks biasa</b>" }],
  history: [{ id: ids[1], mode: "verse", at: 200 }],
};

test("a dummy library backup preserves notes, optional dates and visit mode", () => {
  assert.deepEqual(parseLibraryBackup(JSON.stringify(backup), edition, ids), backup);
});

test("invalid backup data is rejected before import", () => {
  assert.throws(() => parseLibraryBackup("{", edition, ids), /bukan JSON/);
  for (const [change, expected] of [
    [{ version: 2 }, /format atau versi/i],
    [{ edition: "other" }, /edisi/i],
    [{ bookmarks: [{ id: "different:1:1" }] }, /tidak dikenal/],
    [{ bookmarks: [{ id: ids[0] }, { id: ids[0] }] }, /duplikat/],
    [{ notes: [{ id: ids[0], text: "x".repeat(2001) }] }, /isi catatan/i],
    [{ notes: [{ id: ids[0], text: " " }] }, /isi catatan/i],
    [{ history: [{ id: ids[0], at: -1, mode: "verse" }] }, /stempel waktu/i],
    [{ history: [{ id: ids[0], at: 200, mode: "unknown" }] }, /mode baca/i],
  ] as const) {
    assert.throws(() => parseLibraryBackup(JSON.stringify({ ...backup, ...change }), edition, ids), expected);
  }
});

test("history merge keeps the newest visit per entry, retains local ties and respects its cap", () => {
  const first = { id: ids[0], at: 400, mode: "page" } as const;
  const second = { id: ids[1], at: 100, mode: "page" } as const;
  const newer = { ...second, at: 500, mode: "verse" } as const;
  const imported = [{ ...first, mode: "verse" } as const, newer];
  assert.deepEqual(mergeHistory([first, second], imported), [newer, first]);
  assert.deepEqual(mergeHistory(mergeHistory([first, second], imported), imported), [newer, first]);
  const local = Array.from({ length: 30 }, (_, index) => ({ id: String(index), at: 300 - index, mode: "page" } as const));
  assert.deepEqual(mergeHistory(local, [newer]), [newer, ...local.slice(0, 29)]);
});

test("preview distinguishes new and identical records from conflicts without changing either collection", () => {
  const incoming = parseLibraryBackup(JSON.stringify(backup), edition, ids);
  const local = {
    bookmarks: [{ id: ids[0] }],
    notes: [{ id: ids[0], text: "Catatan lokal" }],
    history: [{ id: ids[1], mode: "page" as const, at: 100 }],
  };
  const previous = JSON.stringify(local);
  const preview = compareBackup(incoming, local);
  assert.deepEqual(preview.bookmarks.map(({ action }) => action), ["same", "add"]);
  assert.equal(preview.notes[0].action, "keep-local");
  assert.equal(preview.notes[0].local?.text, "Catatan lokal");
  assert.equal(preview.notes[0].incoming.text, backup.notes[0].text);
  assert.equal(preview.history[0].action, "use-backup");
  assert.equal(compareBackup(incoming, { ...local, history: [{ ...local.history[0], at: 200 }] }).history[0].action, "keep-local");
  assert.equal(compareBackup(incoming, { ...local, notes: null }).notes[0].action, "unavailable");
  assert.equal(JSON.stringify(local), previous);
});

test("history preview identifies visits that fall outside the retention limit", () => {
  const incoming: LibraryBackup = {
    ...parseLibraryBackup(JSON.stringify(backup), edition, ids),
    history: [
      { id: "dummy-edition:2:1", at: 1, mode: "page" },
      { id: "dummy-edition:2:2", at: 400, mode: "verse" },
    ],
  };
  const history = Array.from({ length: 30 }, (_, index) =>
    ({ id: `dummy-edition:3:${index + 1}`, at: 300 - index, mode: "page" as const }));
  const preview = compareBackup(incoming, { bookmarks: [], notes: [], history });
  assert.deepEqual(preview.history.map(({ action }) => action), ["excluded", "add"]);
  assert.deepEqual(preview.droppedHistory, [history[29].id]);
});

test("per-item conflict choices control bookmark, note and history import plans", () => {
  const incoming: LibraryBackup = {
    format: "quran-saku-dummy-library", version: 1, edition,
    bookmarks: [{ id: ids[0], at: 150 }],
    notes: [{ id: ids[0], text: "Catatan cadangan", at: 250 }],
    history: [
      { id: ids[0], mode: "verse", at: 50 },
      { id: ids[1], mode: "page", at: 500 },
    ],
  };
  const local = {
    bookmarks: [{ id: ids[0], at: 100 }],
    notes: [{ id: ids[0], text: "Catatan lokal", at: 200 }],
    history: [
      { id: ids[0], mode: "page" as const, at: 300 },
      { id: ids[1], mode: "verse" as const, at: 400 },
    ],
  };
  const preview = compareBackup(incoming, local);
  assert.equal(backupResolution(new Map(), "bookmarks", preview.bookmarks[0]), "local");
  assert.equal(backupResolution(new Map(), "history", preview.history[1]), "backup");

  const defaultPlan = planBackupImport(preview, new Map());
  assert.deepEqual(defaultPlan.bookmarks, []);
  assert.deepEqual(defaultPlan.notes, []);
  assert.deepEqual(defaultPlan.history.map(({ incoming: { id } }) => id), [ids[1]]);
  assert.deepEqual(Array.from(defaultPlan.replace), [ids[1]]);

  const overrides = new Map([
    [backupChoiceKey("bookmarks", ids[0]), "backup" as const],
    [backupChoiceKey("notes", ids[0]), "backup" as const],
    [backupChoiceKey("history", ids[0]), "backup" as const],
    [backupChoiceKey("history", ids[1]), "local" as const],
  ]);
  const customPlan = planBackupImport(preview, overrides);
  assert.deepEqual(customPlan.bookmarks.map(({ incoming: { id } }) => id), [ids[0]]);
  assert.deepEqual(customPlan.notes.map(({ incoming: { id } }) => id), [ids[0]]);
  assert.deepEqual(customPlan.history.map(({ incoming: { id } }) => id), [ids[0]]);
  assert.deepEqual(Array.from(customPlan.replace), [ids[0]]);
  assert.deepEqual(
    mergeHistory(local.history, customPlan.history.map(({ incoming }) => incoming), customPlan.replace),
    [local.history[1], incoming.history[0]],
  );
});

test("history retention counts update when a conflict resolution changes visit order", () => {
  const localHistory = Array.from({ length: 30 }, (_, index) =>
    ({ id: `dummy-edition:3:${index + 1}`, at: 300 - index, mode: "page" as const }));
  const incoming: LibraryBackup = {
    format: "quran-saku-dummy-library", version: 1, edition,
    bookmarks: [],
    notes: [],
    history: [
      { id: localHistory[0].id, mode: "verse", at: 10 },
      { id: "dummy-edition:2:1", mode: "page", at: 50 },
    ],
  };
  const preview = compareBackup(incoming, { bookmarks: [], notes: [], history: localHistory });
  assert.equal(preview.history[1].action, "excluded");
  assert.equal(planBackupImport(preview, new Map()).excludedHistory, 1);
  assert.equal(planBackupImport(preview, new Map()).droppedHistory, 0);

  const chooseBackup = new Map([[backupChoiceKey("history", localHistory[0].id), "backup" as const]]);
  const plan = planBackupImport(preview, chooseBackup);
  assert.equal(plan.excludedHistory, 0);
  assert.equal(plan.droppedHistory, 1);
  assert.equal(plan.keptHistory.has("dummy-edition:2:1"), true);
  assert.equal(plan.keptHistory.has(localHistory[0].id), false);

  const mixed = planBackupImport(
    compareBackup({
      ...incoming,
      history: [
        ...incoming.history,
        { id: "dummy-edition:2:2", mode: "page", at: 5 },
      ],
    }, { bookmarks: [], notes: [], history: localHistory }),
    chooseBackup,
  );
  assert.equal(mixed.excludedHistory, 1);
  assert.equal(mixed.droppedHistory, 1);
  assert.equal(mixed.keptHistory.has("dummy-edition:2:2"), false);

  const promoted = planBackupImport(
    compareBackup({
      ...incoming,
      history: [{ id: "dummy-edition:2:1", mode: "page", at: 350 }],
    }, { bookmarks: [], notes: [], history: localHistory }),
    new Map(),
  );
  assert.equal(promoted.excludedHistory, 0);
  assert.equal(promoted.droppedHistory, 1);
});
