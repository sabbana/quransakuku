import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildArabicSearchIndex,
  normalizeArabicForSearch,
  searchArabicVerses,
} from "./arabic-search.mts";
import type { Entry } from "./navigation.mts";

const makeEntry = (surah: number, ayah: number, text: string): Entry => ({
  id: `synth:${surah}:${ayah}`,
  index: ayah - 1,
  surah,
  ayah,
  page: 1,
  juz: 1,
  text,
});

test("normalizeArabicForSearch handles harakat, dagger alif modes and alef variants", () => {
  const sample = "\u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0640 \u0625\u0650\u0628\u0652\u0631\u064e\u0670\u0647\u0650\u064a\u0645\u064e";
  assert.equal(normalizeArabicForSearch(sample), "الرحمن ابرهيم");
  assert.equal(normalizeArabicForSearch(sample, { daggerAsAlef: true }), "الرحمان ابراهيم");
  assert.equal(normalizeArabicForSearch("مُوسَىٰ"), "موسي");
  assert.equal(normalizeArabicForSearch("الْحَمْدُ"), "الحمد");
});

test("searchArabicVerses toggles harakat sensitivity without altering display text", () => {
  const original = "ٱلْكِتَٰبُ";
  const entries = [
    makeEntry(1, 1, original),
    makeEntry(1, 2, "كِتَابٌ"),
    makeEntry(1, 3, "بَابٌ"),
  ];
  const index = buildArabicSearchIndex(entries);

  const loose = searchArabicVerses(index, "الكتاب", { ignoreHarakat: true });
  assert.deepEqual(loose.matches.map((entry) => entry.id), ["synth:1:1"]);
  assert.equal(loose.matches[0].text, original);

  const exact = searchArabicVerses(index, "الكتاب", { ignoreHarakat: false });
  assert.equal(exact.total, 0);

  const exactMatch = searchArabicVerses(index, original, { ignoreHarakat: false });
  assert.deepEqual(exactMatch.matches.map((entry) => entry.id), ["synth:1:1"]);
});

test("searchArabicVerses handles empty queries and enforces result limits", () => {
  const entries = Array.from({ length: 5 }, (_, i) => makeEntry(1, i + 1, "كَلِمَةٌ مُشْتَرَكَةٌ"));
  const index = buildArabicSearchIndex(entries);

  assert.deepEqual(searchArabicVerses(index, "   "), { matches: [], total: 0, truncated: false });
  const limited = searchArabicVerses(index, "كلمة", { limit: 2 });
  assert.equal(limited.total, 5);
  assert.equal(limited.matches.length, 2);
  assert.equal(limited.truncated, true);
});
