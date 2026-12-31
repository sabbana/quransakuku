import { readFile, writeFile } from "node:fs/promises";
import {
  type ManifestFileEntry,
  sha256Hex,
  validateTanzilCorpus,
  verifyManifestFiles,
} from "./validate.mts";

const baseDir = new URL("../../.local-corpus/", import.meta.url);
const rawFiles = [
  {
    path: "raw/quran-uthmani-numbered.txt",
    url: "https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true",
  },
  {
    path: "raw/quran-data.xml",
    url: "https://tanzil.net/res/text/metadata/quran-data.xml",
  },
  {
    path: "raw/quran-data.js.head",
    url: "https://tanzil.net/res/text/metadata/quran-data.js",
  },
] as const;

const actualBytes = new Map<string, Uint8Array>();
const entries: ManifestFileEntry[] = [];
for (const file of rawFiles) {
  const bytes = new Uint8Array(await readFile(new URL(file.path, baseDir)));
  actualBytes.set(file.path, bytes);
  entries.push({
    path: file.path,
    url: file.url,
    bytes: bytes.byteLength,
    sha256: sha256Hex(bytes),
  });
}

const decoder = new TextDecoder("utf-8", { fatal: true });
const textRaw = decoder.decode(actualBytes.get("raw/quran-uthmani-numbered.txt"));
const xmlRaw = decoder.decode(actualBytes.get("raw/quran-data.xml"));
const jsHeaderRaw = decoder.decode(actualBytes.get("raw/quran-data.js.head"));

const checkOnly = process.argv.includes("--check");
const manifestUrl = new URL("manifest.json", baseDir);

if (checkOnly) {
  const existing = JSON.parse(await readFile(manifestUrl, "utf8")) as { files: ManifestFileEntry[] };
  verifyManifestFiles(existing.files, actualBytes);
}

const report = validateTanzilCorpus(textRaw, xmlRaw, jsHeaderRaw);

if (!checkOnly) {
  const manifest = {
    schemaVersion: 1,
    purpose: "private-local-dev-only",
    adr: "docs/adr/004-private-tanzil-dev-corpus.md",
    publicReleaseApproved: false,
    edition: "tanzil-uthmani-v1.1",
    metadataEdition: "tanzil-quran-metadata-v1.0",
    attribution: {
      source: "Tanzil Project",
      url: "https://tanzil.net",
      license: "Creative Commons Attribution 3.0 (CC BY 3.0)",
      terms: "Verbatim copies permitted with attribution; altering the Quran text is not allowed.",
    },
    counts: report.counts,
    files: entries,
  };
  await writeFile(manifestUrl, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

const variantNote = report.counts.basmalaVariantSurahs.length
  ? ` (termasuk varian syaddah Tanzil pada surah ${report.counts.basmalaVariantSurahs.join(", ")})`
  : "";
console.log(
  `Korpus lokal Tanzil valid: ${report.counts.surahs} surah, ${report.counts.ayat} ayat, ` +
    `${report.counts.juzs} juz, ${report.counts.pages} halaman, ` +
    `${report.counts.basmalaPrefixedSurahs} surah berawalan Basmala selain 1 & 9${variantNote}.`,
);
for (const entry of entries) {
  console.log(`  ${entry.sha256}  ${entry.bytes} B  ${entry.path}`);
}
console.log(checkOnly ? "Checksum cocok dengan .local-corpus/manifest.json." : "Manifest ditulis ke .local-corpus/manifest.json.");
