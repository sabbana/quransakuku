import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createDummyManifest, verifyDummyPack } from "../pre-f02/pack.mts";
import { partitionStart, readerEntries, readerLink, readerTarget, readerView, savedReaderPosition, searchDummySurahs } from "./navigation.mts";

const data = await readFile(new URL("../pre-f02/fixture.json", import.meta.url));
const bytes = new Uint8Array(data).buffer;
const entries = readerEntries(await verifyDummyPack(bytes, await createDummyManifest(bytes)));

test("library links round-trip through the fragment and resolve only entries in the loaded edition", () => {
  const entry = entries[2];
  const url = new URL(readerLink({ id: entry.id, mode: "verse", note: true }), "http://127.0.0.1:3001");
  assert.equal(url.pathname, "/");
  assert.equal(url.search, "");
  assert.deepEqual(readerTarget(entries, url.hash), { entry, mode: "verse", note: true });
  assert.equal(readerTarget(entries, "#entri=other-edition%3A2%3A1"), undefined);
  assert.deepEqual(readerTarget(entries, "#entri=dummy-edition%3A2%3A1&mode=unknown"), {
    entry, mode: undefined, note: false,
  });
});

test("page and verse views share the active entry when a juz starts mid-page", () => {
  const juzStart = partitionStart(entries, "juz", 2);
  assert.ok(juzStart);
  assert.equal(juzStart.id, "dummy-edition:2:1");
  const page = readerView(entries, juzStart.id, "page");
  assert.deepEqual(page.visible.map((entry) => entry.reference), ["1:2", "2:1"]);
  const verse = readerView(entries, page.active.id, "verse");
  assert.deepEqual(verse.visible.map((entry) => entry.reference), ["2:1"]);
  assert.equal(readerView(entries, verse.active.id, "page").active.id, juzStart.id);
});

test("surah search finds the first entry by dummy name or exact number", () => {
  assert.deepEqual(searchDummySurahs(entries, "").map((surah) => surah.number), [1, 2]);
  const second = [{ id: "dummy-edition:2:1", number: 2, name: "Surah Dummy 2" }];
  assert.deepEqual(searchDummySurahs(entries, "  SURAH  DUMMY 2 "), second);
  assert.deepEqual(searchDummySurahs(entries, "02"), second);
  assert.deepEqual(searchDummySurahs(entries, "3"), []);
  assert.deepEqual(searchDummySurahs(entries, "bacaan"), []);
});

test("last-read restore requires a known entry in this edition and a valid view mode", () => {
  const position = { activeId: "dummy-edition:2:1", mode: "verse" };
  assert.deepEqual(savedReaderPosition(entries, JSON.stringify(position)), position);
  assert.equal(savedReaderPosition(entries, "broken JSON"), undefined);
  assert.equal(savedReaderPosition(entries, null), undefined);
  assert.equal(savedReaderPosition(entries, JSON.stringify({ ...position, activeId: "other:2:1" })), undefined);
  assert.equal(savedReaderPosition(entries, JSON.stringify({ ...position, activeId: "dummy-edition:2:3" })), undefined);
  assert.equal(savedReaderPosition(entries, JSON.stringify({ ...position, mode: "other" })), undefined);
});

test("page and verse steps follow their own order and stop at the boundaries", () => {
  const start = readerView(entries, entries[0].id, "page");
  assert.equal(start.previous, undefined);
  assert.equal(start.next?.reference, "1:2");
  const middle = readerView(entries, entries[2].id, "verse");
  assert.equal(middle.previous?.reference, "1:2");
  assert.equal(middle.next?.reference, "2:2");
  const end = readerView(entries, entries[3].id, "page");
  assert.equal(end.previous?.reference, "1:2");
  assert.equal(end.next, undefined);
  assert.equal(partitionStart(entries, "page", 0), undefined);
  assert.equal(partitionStart(entries, "juz", 3), undefined);
});
