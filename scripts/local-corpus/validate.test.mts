import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseTanzilText,
  sha256Hex,
  validateTanzilCorpus,
  verifyManifestFiles,
} from "./validate.mts";

const copyright = [
  "",
  "# Tanzil Quran Text (Uthmani, Version 1.1)",
  "# License: Creative Commons Attribution 3.0",
  "# https://tanzil.net",
].join("\n");

const jsHeader = [
  "// Quran Metadata (ver 1.0)",
  "// License: Creative Commons Attribution 3.0",
].join("\n");

const syntheticText = [
  "1|1|SYNTH-BASMALA",
  "1|2|SYNTH-1-2",
  "2|1|SYNTH-BASMALA SYNTH-2-1",
  "2|2|SYNTH-2-2",
  copyright,
].join("\n");

const syntheticXml = `<?xml version="1.0" encoding="utf-8" ?>
<quran type="metadata" version="1.0" license="cc-by">
  <suras>
    <sura index="1" ayas="2" start="0" name="S1" tname="One" ename="One" type="Meccan" />
    <sura index="2" ayas="2" start="2" name="S2" tname="Two" ename="Two" type="Medinan" />
  </suras>
  <juzs>
    <juz index="1" sura="1" aya="1" />
    <juz index="2" sura="2" aya="2" />
  </juzs>
  <pages>
    <page index="1" sura="1" aya="1" />
    <page index="2" sura="2" aya="1" />
  </pages>
</quran>`;

const tinyExpected = { surahs: 2, ayat: 4, juzs: 2, pages: 2 };

test("synthetic corpus validates counts, ordering, boundaries and license headers", () => {
  const result = validateTanzilCorpus(syntheticText, syntheticXml, jsHeader, tinyExpected);
  assert.deepEqual(result.counts, {
    surahs: 2,
    ayat: 4,
    juzs: 2,
    pages: 2,
    basmalaPrefixedSurahs: 1,
    basmalaVariantSurahs: [],
  });
});

test("malformed verse lines, missing notices and altered text invariants are rejected", () => {
  assert.throws(() => parseTanzilText("1|1|SYNTH-1\n"), /Uthmani Version 1.1/);
  assert.throws(
    () => parseTanzilText(`1|1| \n${copyright}`),
    /Empty verse text/,
  );
  assert.throws(
    () => parseTanzilText(`1|1|ok\uFFFD\n${copyright}`),
    /Replacement character/,
  );
  assert.throws(
    () => parseTanzilText(`1|1|ok|extra\n${copyright}`),
    /Malformed numbered verse line/,
  );
  assert.throws(
    () => parseTanzilText(`1|1|ok\n# comment\n1|2|later\n${copyright}`),
    /after footer started/,
  );
  assert.throws(
    () => validateTanzilCorpus(syntheticText, syntheticXml.replace('aya="2"', 'aya="9"'), jsHeader, tinyExpected),
    /unknown coordinate/,
  );
  assert.throws(
    () => validateTanzilCorpus(syntheticText.replace("2|1|SYNTH-BASMALA SYNTH-2-1", "2|1|NO-BASMALA"), syntheticXml, jsHeader, tinyExpected),
    /Basmala/,
  );
  assert.throws(
    () => validateTanzilCorpus(syntheticText, syntheticXml, "// missing header", tinyExpected),
    /Quran Metadata \(ver 1.0\)/,
  );
  assert.throws(
    () => validateTanzilCorpus(syntheticText.replace("2|2|", "2|3|"), syntheticXml, jsHeader, tinyExpected),
    /Order mismatch/,
  );
});

test("manifest verification rejects missing files, size changes and digest mismatches", () => {
  const bytes = new TextEncoder().encode("synthetic-corpus");
  const entry = {
    path: "raw/sample.txt",
    url: "https://tanzil.net/",
    bytes: bytes.byteLength,
    sha256: sha256Hex(bytes),
  };
  verifyManifestFiles([entry], new Map([[entry.path, bytes]]));
  assert.throws(() => verifyManifestFiles([entry], new Map()), /Missing corpus file/);
  assert.throws(
    () => verifyManifestFiles([entry], new Map([[entry.path, new TextEncoder().encode("short")]])),
    /Size mismatch/,
  );
  assert.throws(
    () => verifyManifestFiles([entry], new Map([[entry.path, new TextEncoder().encode("synthetic-corput")]])),
    /SHA-256 mismatch/,
  );
});
