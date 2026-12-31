import { readFile, writeFile } from "node:fs/promises";
import {
  type ManifestFileEntry,
  parseTanzilMetadata,
  parseTanzilText,
  sha256Hex,
  validateTanzilCorpus,
  verifyManifestFiles,
} from "./validate.mts";

const baseDir = new URL("../../.local-corpus/", import.meta.url);
const manifestUrl = new URL("manifest.json", baseDir);
const rawManifest = JSON.parse(await readFile(manifestUrl, "utf8")) as {
  edition: string;
  metadataEdition: string;
  attribution: { source: string; url: string; license: string; terms: string };
  files: ManifestFileEntry[];
};

const actualBytes = new Map<string, Uint8Array>();
for (const entry of rawManifest.files) {
  actualBytes.set(entry.path, new Uint8Array(await readFile(new URL(entry.path, baseDir))));
}
verifyManifestFiles(rawManifest.files, actualBytes);

const decoder = new TextDecoder("utf-8", { fatal: true });
const textRaw = decoder.decode(actualBytes.get("raw/quran-uthmani-numbered.txt"));
const xmlRaw = decoder.decode(actualBytes.get("raw/quran-data.xml"));
const jsHeaderRaw = decoder.decode(actualBytes.get("raw/quran-data.js.head"));

const validation = validateTanzilCorpus(textRaw, xmlRaw, jsHeaderRaw);
const { verses, copyrightBlock } = parseTanzilText(textRaw);
const metadata = parseTanzilMetadata(xmlRaw);

const metadataNotice = jsHeaderRaw
  .split(/\r?\n/)
  .filter((line) => line.startsWith("//"))
  .slice(0, 3)
  .join("\n");

const pack = {
  schemaVersion: 1,
  purpose: "private-local-dev-only",
  adr: "docs/adr/004-private-tanzil-dev-corpus.md",
  publicReleaseApproved: false,
  edition: rawManifest.edition,
  metadataEdition: rawManifest.metadataEdition,
  attribution: {
    ...rawManifest.attribution,
    textCopyright: copyrightBlock,
    metadataNotice,
  },
  counts: validation.counts,
  suras: metadata.suras,
  juzs: metadata.juzs,
  pages: metadata.pages,
  verses: verses.map(({ surah, ayah, text }): [number, number, string] => [surah, ayah, text]),
};

const packBytes = new TextEncoder().encode(JSON.stringify(pack));
const packSha256 = sha256Hex(packBytes);

await writeFile(new URL("pack.json", baseDir), packBytes);
await writeFile(
  new URL("pack.manifest.json", baseDir),
  `${JSON.stringify(
    {
      schemaVersion: 1,
      purpose: "private-local-dev-only",
      edition: pack.edition,
      metadataEdition: pack.metadataEdition,
      counts: pack.counts,
      packFile: "pack.json",
      bytes: packBytes.byteLength,
      sha256: packSha256,
      sourceManifestFiles: rawManifest.files,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Paket lokal Tanzil dibuat: ${pack.counts.surahs} surah, ${pack.counts.ayat} ayat, ` +
    `${pack.counts.juzs} juz, ${pack.counts.pages} halaman.`,
);
console.log(`  ${packSha256}  ${packBytes.byteLength} B  .local-corpus/pack.json`);
