import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type LibraryCollectionGroup,
  type LibraryItem,
  filterLibraryGroups,
  sortLibraryItems,
} from "./library-search.mts";

const makeItem = (overrides: Partial<LibraryItem>): LibraryItem => ({
  kind: "bookmark",
  kindLabel: "Bookmark",
  id: "synth:1:1",
  surah: 1,
  ayah: 1,
  page: 1,
  juz: 1,
  surahName: "الأولى",
  surahTname: "Al-Ulaa",
  reference: "1:1",
  title: "Al-Ulaa 1:1 · Hal. 1 · Juz 1",
  href: "/#id=synth%3A1%3A1",
  ...overrides,
});

test("filterLibraryGroups matches reference, surah, page, juz and full note text", () => {
  const longNote = `${"pengantar ".repeat(25)}kata-rahasia-jauh`;
  const bookmark = makeItem({ id: "synth:2:255", surah: 2, ayah: 255, page: 42, juz: 3, surahTname: "Al-Baqara", reference: "2:255", title: "Al-Baqara 2:255 · Hal. 42 · Juz 3" });
  const note = makeItem({ kind: "catatan", kindLabel: "Catatan pribadi", id: "synth:3:1", surah: 3, ayah: 1, page: 50, juz: 3, surahName: "الثالثة", surahTname: "Aal-i-Imraan", reference: "3:1", preview: longNote });
  const groups: LibraryCollectionGroup[] = [
    { kind: "bookmark", label: "bookmark", items: [bookmark] },
    { kind: "catatan", label: "catatan pribadi", items: [note] },
    { kind: "riwayat", label: "riwayat baca", items: null },
  ];

  assert.deepEqual(filterLibraryGroups(groups, "2:255", "all")[0].items, [bookmark]);
  assert.deepEqual(filterLibraryGroups(groups, "baqara", "all")[0].items, [bookmark]);
  assert.deepEqual(filterLibraryGroups(groups, "halaman 42", "all")[0].items, [bookmark]);
  assert.deepEqual(filterLibraryGroups(groups, "kata-rahasia-jauh", "all")[1].items, [note]);
  assert.deepEqual(filterLibraryGroups(groups, "juz 3", "catatan").map((g) => g.kind), ["catatan"]);
  assert.equal(filterLibraryGroups(groups, "juz 3", "all")[2].items, null);
  assert.deepEqual(filterLibraryGroups(groups, "tidak-ada", "all")[0].items, []);
});

test("sortLibraryItems supports newest (undated last) and numeric surah/ayah order", () => {
  const undated = makeItem({ id: "synth:1:2", surah: 1, ayah: 2, at: undefined });
  const older = makeItem({ id: "synth:10:1", surah: 10, ayah: 1, at: 100 });
  const newer = makeItem({ id: "synth:2:5", surah: 2, ayah: 5, at: 200 });
  const tie = makeItem({ id: "synth:2:10", surah: 2, ayah: 10, at: 200 });

  assert.deepEqual(
    sortLibraryItems([undated, older, tie, newer], "newest").map((item) => item.id),
    [newer.id, tie.id, older.id, undated.id],
  );
  assert.deepEqual(
    sortLibraryItems([older, tie, newer, undated], "surah").map((item) => item.id),
    [undated.id, newer.id, tie.id, older.id],
  );
});
