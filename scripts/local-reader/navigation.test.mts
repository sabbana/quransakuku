import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type LocalPack,
  buildNavigationIndex,
  parseLastRead,
  parseReaderLink,
  parseVerseJump,
  readerLink,
  searchSurahs,
  splitBasmalaForDisplay,
  stepPage,
  stepVerse,
} from "./navigation.mts";

const syntheticPack: LocalPack = {
  schemaVersion: 1,
  purpose: "private-local-dev-only",
  publicReleaseApproved: false,
  edition: "synth-uthmani",
  metadataEdition: "synth-meta",
  attribution: {
    source: "Synthetic Test",
    url: "https://example.test",
    license: "CC BY 3.0",
    terms: "Verbatim synthetic test fixture.",
    textCopyright: "Synthetic",
    metadataNotice: "Synthetic",
  },
  suras: [
    { index: 1, ayas: 2, start: 0, name: "الأولى", tname: "Al-Ulaa", ename: "The First", type: "Meccan" },
    { index: 2, ayas: 3, start: 2, name: "الثانية", tname: "Ath-Thaaniya", ename: "The Second", type: "Medinan" },
  ],
  juzs: [
    { index: 1, sura: 1, aya: 1 },
    { index: 2, sura: 2, aya: 2 },
  ],
  pages: [
    { index: 1, sura: 1, aya: 1 },
    { index: 2, sura: 2, aya: 1 },
  ],
  verses: [
    [1, 1, "SYNTH-1-1"],
    [1, 2, "SYNTH-1-2"],
    [2, 1, "SYNTH-2-1"],
    [2, 2, "SYNTH-2-2"],
    [2, 3, "SYNTH-2-3"],
  ],
};

test("navigation maps pages and mid-page juz starts accurately", () => {
  const nav = buildNavigationIndex(syntheticPack);
  const midPageJuz = nav.juzStarts.get(2);
  assert.ok(midPageJuz);
  assert.equal(midPageJuz.surah, 2);
  assert.equal(midPageJuz.ayah, 2);
  assert.equal(midPageJuz.page, 2);
  assert.equal(midPageJuz.juz, 2);
  assert.deepEqual(
    nav.byPage.get(2)?.map((entry) => `${entry.surah}:${entry.ayah}`),
    ["2:1", "2:2", "2:3"],
  );
  assert.equal(nav.byId.get(midPageJuz.id)?.text, "SYNTH-2-2");
});

test("page and verse stepping respect boundaries and cross-surah transitions", () => {
  const nav = buildNavigationIndex(syntheticPack);
  const first = nav.entries[0];
  const last = nav.entries[nav.entries.length - 1];
  assert.equal(stepVerse(nav, first, -1), first);
  assert.equal(stepVerse(nav, last, 1), last);
  assert.equal(stepPage(nav, first, -1), first);
  assert.equal(stepPage(nav, last, 1), last);

  const crossSurah = stepVerse(nav, nav.entries[1], 1);
  assert.equal(crossSurah.surah, 2);
  assert.equal(crossSurah.ayah, 1);

  const nextPage = stepPage(nav, first, 1);
  assert.equal(nextPage.page, 2);
  assert.equal(nextPage.surah, 2);
  assert.equal(nextPage.ayah, 1);
});

test("surah search supports exact number, Arabic name, transliteration and English name", () => {
  assert.deepEqual(searchSurahs(syntheticPack.suras, "2").map((s) => s.index), [2]);
  assert.deepEqual(searchSurahs(syntheticPack.suras, "الأولى").map((s) => s.index), [1]);
  assert.deepEqual(searchSurahs(syntheticPack.suras, "thaaniya").map((s) => s.index), [2]);
  assert.deepEqual(searchSurahs(syntheticPack.suras, "first").map((s) => s.index), [1]);
  assert.deepEqual(searchSurahs(syntheticPack.suras, "tidak-ada"), []);
});

test("last-read restoration validates edition ID and view mode", () => {
  const nav = buildNavigationIndex(syntheticPack);
  assert.deepEqual(
    parseLastRead(JSON.stringify({ id: "synth-uthmani:2:2", mode: "verse" }), nav),
    { id: "synth-uthmani:2:2", mode: "verse" },
  );
  assert.equal(parseLastRead("{broken", nav), null);
  assert.equal(parseLastRead(JSON.stringify({ id: "other:1:1", mode: "page" }), nav), null);
  assert.equal(parseLastRead(JSON.stringify({ id: "synth-uthmani:1:1", mode: "invalid" }), nav), null);
});

test("readerLink round-trips through fragment and validates edition IDs", () => {
  const nav = buildNavigationIndex(syntheticPack);
  const link = readerLink({ id: "synth-uthmani:2:2", mode: "verse", note: true });
  const parsed = parseReaderLink(link.slice(1), nav);
  assert.ok(parsed);
  assert.equal(parsed.entry.id, "synth-uthmani:2:2");
  assert.equal(parsed.mode, "verse");
  assert.equal(parsed.openNote, true);

  assert.equal(parseReaderLink("#id=unknown%3A1%3A1", nav), null);
  assert.equal(parseReaderLink("#mode=verse", nav), null);
  const fallbackMode = parseReaderLink("#id=synth-uthmani%3A1%3A1&mode=bad", nav);
  assert.ok(fallbackMode);
  assert.equal(fallbackMode.mode, undefined);
  assert.equal(fallbackMode.openNote, false);
});

test("parseVerseJump resolves surah:ayah, alternate separators and single surah numbers", () => {
  const nav = buildNavigationIndex(syntheticPack);
  const exact = parseVerseJump("2:3", nav);
  assert.equal(exact.ok, true);
  if (exact.ok) assert.equal(exact.entry.id, "synth-uthmani:2:3");

  const spaced = parseVerseJump(" 2 . 2 ", nav);
  assert.equal(spaced.ok, true);
  if (spaced.ok) assert.equal(spaced.entry.id, "synth-uthmani:2:2");

  const surahOnly = parseVerseJump("2", nav);
  assert.equal(surahOnly.ok, true);
  if (surahOnly.ok) assert.equal(surahOnly.entry.id, "synth-uthmani:2:1");

  const badSurah = parseVerseJump("9:1", nav);
  assert.equal(badSurah.ok, false);
  const badAyah = parseVerseJump("1:9", nav);
  assert.equal(badAyah.ok, false);
  const badFormat = parseVerseJump("abc", nav);
  assert.equal(badFormat.ok, false);
});

test("splitBasmalaForDisplay separates Basmala cleanly without altering canonical text", () => {
  const basmala = "\u0628\u0650SYNTH-B";
  const shaddaBasmala = "\u0628\u0651\u0650SYNTH-B";
  const base = (surah: number, ayah: number, text: string) => ({
    id: `synth:${surah}:${ayah}`,
    index: 0,
    surah,
    ayah,
    page: 1,
    juz: 1,
    text,
  });

  // Surah 1: Basmala IS ayah 1
  assert.deepEqual(splitBasmalaForDisplay(base(1, 1, basmala), basmala), {
    basmala: null,
    verse: basmala,
  });
  // Surah 9: no Basmala
  assert.deepEqual(splitBasmalaForDisplay(base(9, 1, "S9-A1"), basmala), {
    basmala: null,
    verse: "S9-A1",
  });
  // Standard surah ayah 1: lossless split
  const s2 = base(2, 1, `${basmala} S2-A1`);
  const split2 = splitBasmalaForDisplay(s2, basmala);
  assert.deepEqual(split2, { basmala, verse: "S2-A1" });
  assert.equal(`${split2.basmala} ${split2.verse}`, s2.text);
  // Surah 95/97 Tanzil shadda variant: lossless split
  const s95 = base(95, 1, `${shaddaBasmala} S95-A1`);
  const split95 = splitBasmalaForDisplay(s95, basmala);
  assert.deepEqual(split95, { basmala: shaddaBasmala, verse: "S95-A1" });
  assert.equal(`${split95.basmala} ${split95.verse}`, s95.text);
  // Non-ayah-1 untouched
  assert.deepEqual(splitBasmalaForDisplay(base(2, 2, `${basmala} S2-A2`), basmala), {
    basmala: null,
    verse: `${basmala} S2-A2`,
  });
});
