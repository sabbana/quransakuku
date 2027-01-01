import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EQURAN_AUDIO_ORIGIN,
  buildReaderHref,
  filterSurahs,
  isAllowedAudioUrl,
  isCacheFresh,
  parseReaderParams,
  parseSurahDetailResponse,
  parseSurahListResponse,
  parseTafsirResponse,
  parseVerseJump,
} from "../app/lib/equran.ts";
import {
  DEFAULT_READING_PREFS,
  parseReadingPrefs,
  stepArabicSize,
} from "../app/lib/reading-prefs.ts";

function makeSummary(nomor: number, overrides: Record<string, unknown> = {}) {
  return {
    nomor,
    nama: `سورة ${nomor}`,
    namaLatin: `Surah ${nomor}`,
    jumlahAyat: 1,
    tempatTurun: "Mekah",
    arti: `Arti ${nomor}`,
    deskripsi: `Deskripsi ${nomor}`,
    audioFull: {
      "05": `${EQURAN_AUDIO_ORIGIN}audio-full/Misyari-Rasyid-Al-Afasi/${String(nomor).padStart(3, "0")}.mp3`,
    } as Record<string, string>,
    ...overrides,
  };
}

test("isAllowedAudioUrl accepts only https://cdn.equran.id/ URLs", () => {
  assert.equal(isAllowedAudioUrl("https://cdn.equran.id/audio-per-ayat/q/001001.mp3"), true);
  assert.equal(isAllowedAudioUrl("http://cdn.equran.id/audio-per-ayat/q/001001.mp3"), false);
  assert.equal(isAllowedAudioUrl("https://cdn.equran.id.evil.test/001001.mp3"), false);
  assert.equal(isAllowedAudioUrl("https://example.test/001001.mp3"), false);
  assert.equal(isAllowedAudioUrl("not-a-url"), false);
  assert.equal(isAllowedAudioUrl(null), false);
});

test("parseSurahListResponse validates 114 surahs and strips disallowed audio URLs", () => {
  const list = Array.from({ length: 114 }, (_, idx) => makeSummary(idx + 1));
  list[0].audioFull["01"] = "https://evil.test/bad.mp3";
  const parsed = parseSurahListResponse({ code: 200, message: "ok", data: list });
  assert.equal(parsed.length, 114);
  assert.equal(parsed[0].audioFull["01"], undefined);
  assert.ok(parsed[0].audioFull["05"]?.startsWith(EQURAN_AUDIO_ORIGIN));

  assert.throws(
    () => parseSurahListResponse({ code: 200, data: list.slice(0, 10) }),
    /10\/114/,
  );
  assert.throws(() => parseSurahListResponse({ code: 500, data: list }), /tidak valid/);
});

test("parseSurahDetailResponse preserves canonical teksArab verbatim and checks ayah count", () => {
  const rawArabic = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
  const parsed = parseSurahDetailResponse({
    code: 200,
    data: {
      ...makeSummary(1, { nama: "الفاتحة", namaLatin: "Al-Fatihah", jumlahAyat: 2 }),
      ayat: [
        {
          nomorAyat: 1,
          teksArab: rawArabic,
          teksLatin: "Bismillah",
          teksIndonesia: "Dengan nama Allah",
          audio: {
            "05": "https://cdn.equran.id/audio-per-ayat/Misyari-Rasyid-Al-Afasi/001001.mp3",
            "02": "https://untrusted.example/001001.mp3",
          },
        },
        {
          nomorAyat: 2,
          teksArab: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
          teksLatin: "Alhamdulillah",
          teksIndonesia: "Segala puji bagi Allah",
          audio: {
            "05": "https://cdn.equran.id/audio-per-ayat/Misyari-Rasyid-Al-Afasi/001002.mp3",
          },
        },
      ],
      suratSelanjutnya: {
        nomor: 2,
        nama: "البقرة",
        namaLatin: "Al-Baqarah",
        jumlahAyat: 286,
        tempatTurun: "Madinah",
      },
      suratSebelumnya: false,
    },
  });
  assert.equal(parsed.ayat[0].teksArab, rawArabic);
  assert.equal(parsed.ayat[0].audio["02"], undefined);
  assert.equal(parsed.suratSebelumnya, false);
  assert.ok(parsed.suratSelanjutnya !== false);
  assert.equal(parsed.suratSelanjutnya.nomor, 2);

  assert.throws(
    () =>
      parseSurahDetailResponse({
        code: 200,
        data: { ...makeSummary(1, { jumlahAyat: 2 }), ayat: [] },
      }),
    /0\/2/,
  );
});

test("parseTafsirResponse validates tafsir entries cleanly", () => {
  const parsed = parseTafsirResponse({
    code: 200,
    data: {
      ...makeSummary(21, { namaLatin: "Al-Anbiya", jumlahAyat: 112 }),
      tafsir: [{ ayat: 33, teks: "Contoh tafsir pengujian unit." }],
    },
  });
  assert.equal(parsed.nomor, 21);
  assert.equal(parsed.tafsir[0].ayat, 33);
  assert.throws(
    () =>
      parseTafsirResponse({
        code: 200,
        data: { ...makeSummary(21), tafsir: [{ ayat: 0, teks: "" }] },
      }),
    /tidak valid/,
  );
});

test("filterSurahs, parseReaderParams, buildReaderHref and isCacheFresh work accurately", () => {
  const sample = parseSurahListResponse({
    code: 200,
    data: Array.from({ length: 114 }, (_, idx) => {
      const n = idx + 1;
      if (n === 21) return makeSummary(21, { nama: "الأنبياء", namaLatin: "Al-Anbiya", arti: "Nabi-Nabi" });
      if (n === 36) return makeSummary(36, { nama: "يس", namaLatin: "Yasin", arti: "Yasin" });
      return makeSummary(n);
    }),
  });
  assert.equal(filterSurahs(sample, "").length, 114);
  assert.deepEqual(filterSurahs(sample, "36").map((s) => s.nomor), [36]);
  assert.deepEqual(filterSurahs(sample, "anbiya").map((s) => s.nomor), [21]);
  assert.deepEqual(filterSurahs(sample, "الأنبياء").map((s) => s.nomor), [21]);
  assert.deepEqual(filterSurahs(sample, "nabi-nabi").map((s) => s.nomor), [21]);

  assert.deepEqual(parseReaderParams(new URLSearchParams("surah=21&ayah=33&mode=watch")), {
    surah: 21,
    ayah: 33,
    mode: "watch",
  });
  assert.deepEqual(parseReaderParams(new URLSearchParams("surah=999&ayah=-2&mode=bogus")), {
    surah: 1,
    ayah: 1,
    mode: "read",
  });
  assert.equal(buildReaderHref({ surah: 21, ayah: 33, mode: "watch" }), "/quran/baca?surah=21&ayah=33&mode=watch");
  assert.equal(buildReaderHref({ surah: 1, ayah: 1, mode: "read" }), "/quran/baca?surah=1&ayah=1");

  assert.equal(isCacheFresh(1000, 5000, 4000), true);
  assert.equal(isCacheFresh(1000, 5000, 6000), false);
  assert.equal(isCacheFresh(7000, 5000, 6000), false);
});

test("parseReadingPrefs and stepArabicSize handle defaults and corrupt storage safely", () => {
  assert.deepEqual(parseReadingPrefs(null), DEFAULT_READING_PREFS);
  assert.deepEqual(parseReadingPrefs("{corrupt"), DEFAULT_READING_PREFS);
  assert.deepEqual(
    parseReadingPrefs(
      JSON.stringify({
        arabicFont: "noto",
        arabicSize: "lg",
        showLatin: true,
        showTranslation: false,
        qariId: "03",
      }),
    ),
    {
      arabicFont: "noto",
      arabicSize: "lg",
      showLatin: true,
      showTranslation: false,
      qariId: "03",
    },
  );
  assert.deepEqual(
    parseReadingPrefs(JSON.stringify({ arabicFont: "comic", arabicSize: "xl", qariId: "99" })),
    { ...DEFAULT_READING_PREFS, arabicSize: "xl" },
  );
  assert.equal(stepArabicSize("sm", -1), "sm");
  assert.equal(stepArabicSize("md", 1), "lg");
  assert.equal(stepArabicSize("xl", 1), "xl");
});

test("parseVerseJump supports surah:ayah, alternate separators, single surah and bounds checking", () => {
  assert.deepEqual(parseVerseJump("2:255"), { ok: true, surah: 2, ayah: 255 });
  assert.deepEqual(parseVerseJump("55.19"), { ok: true, surah: 55, ayah: 19 });
  assert.deepEqual(parseVerseJump("67 3"), { ok: true, surah: 67, ayah: 3 });
  assert.deepEqual(parseVerseJump("36"), { ok: true, surah: 36, ayah: 1 });

  assert.equal(parseVerseJump("").ok, false);
  assert.equal(parseVerseJump("0:1").ok, false);
  assert.equal(parseVerseJump("115:1").ok, false);
  assert.equal(parseVerseJump("2:0").ok, false);
  assert.equal(parseVerseJump("al-fatihah").ok, false);

  const surahs = [makeSummary(1, { namaLatin: "Al-Fatihah", jumlahAyat: 7 })];
  const tooHigh = parseVerseJump("1:8", surahs);
  assert.equal(tooHigh.ok, false);
  if (!tooHigh.ok) assert.match(tooHigh.error, /Al-Fatihah.*7 ayat/);
  assert.deepEqual(parseVerseJump("1:7", surahs), { ok: true, surah: 1, ayah: 7 });
});
