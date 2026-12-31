import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  type PackManifest,
  type Visit,
  addHistoryVisit,
  historyLimit,
  isBookmarked,
  listBookmarkedIds,
  maxNoteLength,
  toggleBookmark,
  validateNoteText,
  verifyPackBytes,
} from "./storage.mts";

const syntheticPack = {
  schemaVersion: 1,
  purpose: "private-local-dev-only",
  publicReleaseApproved: false,
  edition: "synth-uthmani",
  metadataEdition: "synth-meta",
  attribution: {
    source: "Synthetic",
    url: "https://example.test",
    license: "CC BY 3.0",
    terms: "Test only",
    textCopyright: "Synthetic",
    metadataNotice: "Synthetic",
  },
  suras: [{ index: 1, ayas: 1, start: 0, name: "S1", tname: "One", ename: "One", type: "Meccan" }],
  juzs: [{ index: 1, sura: 1, aya: 1 }],
  pages: [{ index: 1, sura: 1, aya: 1 }],
  verses: [[1, 1, "SYNTH-1-1"]],
};

const raw = new TextEncoder().encode(JSON.stringify(syntheticPack));
const manifest: PackManifest = {
  schemaVersion: 1,
  purpose: "private-local-dev-only",
  edition: "synth-uthmani",
  metadataEdition: "synth-meta",
  counts: { surahs: 1, ayat: 1, juzs: 1, pages: 1 },
  packFile: "pack.json",
  bytes: raw.byteLength,
  sha256: createHash("sha256").update(raw).digest("hex"),
};

test("verifyPackBytes accepts valid SHA-256 pack and rejects tampering or count mismatch", async () => {
  const verified = await verifyPackBytes(raw.buffer, manifest);
  assert.equal(verified.edition, "synth-uthmani");
  assert.equal(verified.verses[0][2], "SYNTH-1-1");

  const tampered = new Uint8Array(raw);
  tampered[0] = tampered[0] === 123 ? 91 : 123;
  await assert.rejects(() => verifyPackBytes(tampered.buffer, manifest), /SHA-256/);
  await assert.rejects(
    () => verifyPackBytes(raw.slice(0, 10).buffer, manifest),
    /Ukuran paket/,
  );
  await assert.rejects(
    () => verifyPackBytes(raw.buffer, { ...manifest, counts: { ...manifest.counts, ayat: 2 } }),
    /Jumlah surah/,
  );
});

test("bookmarks are isolated by edition-scoped ID and support toggle and ordering", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  const first = "tanzil-uthmani-v1.1:1:1";
  const second = "tanzil-uthmani-v1.1:2:255";
  const dummy = "dummy-edition:1:1";

  assert.equal(isBookmarked(first, storage), false);
  assert.equal(toggleBookmark(first, storage), true);
  assert.equal(isBookmarked(first, storage), true);
  assert.equal(isBookmarked(dummy, storage), false);
  data.set(`quran-saku:local-bookmark:${second}`, "saved-at:9999999999999");

  assert.deepEqual(
    listBookmarkedIds([first, second, dummy], storage).map((item) => item.id),
    [second, first],
  );
  assert.equal(toggleBookmark(first, storage), false);
  assert.equal(isBookmarked(first, storage), false);
});

test("history deduplicates visits, moves repeated entry first and respects 30-entry cap", () => {
  const initial: Visit[] = Array.from({ length: historyLimit }, (_, i) => ({
    id: `tanzil-uthmani-v1.1:2:${i + 1}`,
    mode: "page",
    at: 1000 - i,
  }));
  const repeat: Visit = { id: initial[5].id, mode: "verse", at: 2000 };
  const afterRepeat = addHistoryVisit(initial, repeat);
  assert.equal(afterRepeat.length, historyLimit);
  assert.deepEqual(afterRepeat[0], repeat);
  assert.equal(afterRepeat.filter((item) => item.id === repeat.id).length, 1);

  const extra: Visit = { id: "tanzil-uthmani-v1.1:3:1", mode: "page", at: 3000 };
  const afterExtra = addHistoryVisit(afterRepeat, extra);
  assert.equal(afterExtra.length, historyLimit);
  assert.deepEqual(afterExtra[0], extra);
  assert.equal(afterExtra.some((item) => item.id === initial[historyLimit - 1].id), false);
});

test("note validation trims blank-only input and enforces length limit", () => {
  assert.equal(validateNoteText("   \n  "), "");
  assert.equal(validateNoteText("Catatan lokal"), "Catatan lokal");
  assert.throws(() => validateNoteText("x".repeat(maxNoteLength + 1)), /batas 2000/);
});
