import assert from "node:assert/strict";
import { test } from "node:test";
import { bookmarkSavedAt, bookmarkedEntries, importBookmarks, toggleBookmark } from "./bookmarks.mts";

test("bookmarks persist independently by edition and entry ID", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  const first = { id: "dummy-edition:1:1" };
  const second = { id: "dummy-edition:1:2" };
  const otherEdition = { id: "other-edition:1:1" };
  assert.deepEqual(bookmarkedEntries([first, second], storage), []);
  data.set(`quran-saku:dummy-bookmark:${first.id}`, "1");
  assert.equal(bookmarkSavedAt(first.id, storage), undefined);
  const before = Date.now();
  assert.equal(toggleBookmark(second.id, storage), true);
  assert.ok((bookmarkSavedAt(second.id, storage) ?? 0) >= before);
  assert.deepEqual(bookmarkedEntries([first, second, otherEdition], storage), [first, second]);
  assert.equal(toggleBookmark(first.id, storage), false);
  assert.deepEqual(bookmarkedEntries([first, second], storage), [second]);
});

test("bookmark import checks expected values before writing any override", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  const first = "dummy-edition:1:1";
  const second = "dummy-edition:1:2";
  data.set(`quran-saku:dummy-bookmark:${first}`, "saved-at:100");
  data.set(`quran-saku:dummy-bookmark:${second}`, "saved-at:250");

  assert.throws(
    () => importBookmarks(
      [{ id: first, at: 500 }, { id: second, at: 600 }],
      storage,
      new Map([[first, { at: 100 }], [second, { at: 200 }]]),
    ),
    /Bookmark changed after preview/,
  );
  assert.equal(bookmarkSavedAt(first, storage), 100);
  assert.equal(bookmarkSavedAt(second, storage), 250);

  importBookmarks(
    [{ id: first, at: 500 }, { id: second }],
    storage,
    new Map([[first, { at: 100 }], [second, { at: 250 }]]),
  );
  assert.equal(bookmarkSavedAt(first, storage), 500);
  assert.equal(data.get(`quran-saku:dummy-bookmark:${second}`), "1");
});
