import assert from "node:assert/strict";
import { test } from "node:test";
import { type LibraryCollection, filterLibrary, sortLibraryItems } from "./library-search.mts";

const first = { title: "Entri 1:2 · Halaman 2 · Juz 1", reference: "1:2", surah: 1, ayah: 2, href: "/#first" };
const second = {
  title: "Entri 2:1 · Halaman 2 · Juz 2", reference: "2:1", surah: 2, ayah: 1, href: "/#second",
  preview: `${"teks ".repeat(45)}Kalimat\nTerakhir`,
};
const later = { title: "Entri 11:21 · Halaman 9 · Juz 3", reference: "11:21", surah: 11, ayah: 21, href: "/#later" };
const collections: LibraryCollection[] = [
  { kind: "bookmark", label: "bookmark", items: [first, later] },
  { kind: "catatan", label: "catatan pribadi", items: [second] },
  { kind: "riwayat", label: "riwayat baca", items: null },
];

test("library search matches entry references, surah, page, juz and full note text", () => {
  assert.deepEqual(filterLibrary(collections, " 1 : 2 ", "all")[0].items, [first]);
  assert.deepEqual(filterLibrary(collections, "SURAH  DUMMY 2", "catatan")[0].items, [second]);
  assert.deepEqual(filterLibrary(collections, "surah 2", "catatan")[0].items, [second]);
  assert.deepEqual(filterLibrary(collections, "Halaman 2", "bookmark")[0].items, [first]);
  assert.deepEqual(filterLibrary(collections, "Juz 2", "bookmark")[0].items, []);
  assert.deepEqual(filterLibrary(collections, "kalimat terakhir", "catatan")[0].items, [second]);
});

test("category and search combine without mutating the local collections or obscuring a storage error", () => {
  assert.deepEqual(filterLibrary(collections, "Halaman 2", "catatan").map(({ items }) => items), [[second]]);
  assert.deepEqual(filterLibrary(collections, "tidak ditemukan", "all").map(({ items }) => items), [[], [], null]);
  assert.deepEqual(filterLibrary(collections, "   ", "all"), collections);
});

test("newest uses saved timestamps across collections and leaves undated records last", () => {
  const history = { ...first, at: 200, href: "/#history" };
  const note = { ...second, at: 300 };
  const bookmark = { ...later, at: 100 };
  const items = [bookmark, first, note, history];
  assert.deepEqual(sortLibraryItems(items, "newest"), [note, history, bookmark, first]);
  assert.deepEqual(items, [bookmark, first, note, history]);
});

test("surah and ayah sort numerically, including when newest timestamps tie", () => {
  const firstAyah = { ...first, ayah: 1, reference: "1:1", at: 100 };
  const tenthAyah = { ...first, ayah: 10, reference: "1:10", at: 100 };
  const secondAyah = { ...first, at: 100 };
  const secondSurah = { ...second, at: 100 };
  const laterSurah = { ...later, at: 100 };
  const items = [laterSurah, tenthAyah, secondSurah, firstAyah, secondAyah];
  const sorted = [firstAyah, secondAyah, tenthAyah, secondSurah, laterSurah];
  assert.deepEqual(sortLibraryItems(items, "surah"), sorted);
  assert.deepEqual(sortLibraryItems(items, "newest"), sorted);
});
