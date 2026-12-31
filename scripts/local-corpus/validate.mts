import { createHash } from "node:crypto";

export type CorpusVerse = { surah: number; ayah: number; text: string };
export type SuraMeta = { index: number; ayas: number; start: number; name: string; tname: string; ename: string; type: string };
export type Coordinate = { index: number; sura: number; aya: number };
export type TanzilMetadata = {
  version: string;
  license: string;
  suras: SuraMeta[];
  juzs: Coordinate[];
  pages: Coordinate[];
};

export type ExpectedCounts = { surahs: number; ayat: number; juzs: number; pages: number };

export const defaultExpectedCounts: ExpectedCounts = {
  surahs: 114,
  ayat: 6236,
  juzs: 30,
  pages: 604,
};

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function parseAttributes(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const match of raw.matchAll(/(\w+)="([^"]*)"/g)) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function positiveInt(value: string | undefined, label: string): number {
  if (!value || !/^\d+$/.test(value)) throw new Error(`Invalid integer for ${label}: ${value ?? "missing"}`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new Error(`Out-of-range integer for ${label}: ${value}`);
  return parsed;
}

function nonNegativeInt(value: string | undefined, label: string): number {
  if (!value || !/^\d+$/.test(value)) throw new Error(`Invalid integer for ${label}: ${value ?? "missing"}`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error(`Out-of-range integer for ${label}: ${value}`);
  return parsed;
}

export function parseTanzilText(raw: string): { verses: CorpusVerse[]; copyrightBlock: string } {
  const lines = raw.split(/\r?\n/);
  const verses: CorpusVerse[] = [];
  const footer: string[] = [];
  let inFooter = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line === "" || line.startsWith("#")) {
      if (verses.length === 0 && line === "") {
        throw new Error(`Unexpected leading empty line at line ${i + 1}`);
      }
      inFooter = true;
      footer.push(line);
      continue;
    }
    if (inFooter) {
      throw new Error(`Unexpected verse line after footer started at line ${i + 1}`);
    }
    const firstSep = line.indexOf("|");
    const secondSep = firstSep === -1 ? -1 : line.indexOf("|", firstSep + 1);
    if (firstSep === -1 || secondSep === -1 || line.indexOf("|", secondSep + 1) !== -1) {
      throw new Error(`Malformed numbered verse line at line ${i + 1}`);
    }
    const surah = positiveInt(line.slice(0, firstSep), `line ${i + 1} surah`);
    const ayah = positiveInt(line.slice(firstSep + 1, secondSep), `line ${i + 1} ayah`);
    const text = line.slice(secondSep + 1);
    if (text.length === 0 || text.trim().length === 0) {
      throw new Error(`Empty verse text at ${surah}:${ayah}`);
    }
    if (text.includes("\uFFFD")) {
      throw new Error(`Replacement character found at ${surah}:${ayah}`);
    }
    verses.push({ surah, ayah, text });
  }

  const copyrightBlock = footer.join("\n").trim();
  if (!copyrightBlock.includes("Tanzil Quran Text (Uthmani, Version 1.1)")) {
    throw new Error("Missing Tanzil Uthmani Version 1.1 notice in copyright block");
  }
  if (!copyrightBlock.includes("Creative Commons Attribution 3.0")) {
    throw new Error("Missing Creative Commons Attribution 3.0 license notice");
  }
  if (!copyrightBlock.includes("tanzil.net")) {
    throw new Error("Missing tanzil.net attribution link in copyright block");
  }

  return { verses, copyrightBlock };
}

function parseCoordinates(xml: string, tag: "juz" | "page"): Coordinate[] {
  const result: Coordinate[] = [];
  const pattern = new RegExp(`<${tag}\\s+([^>]*?)\\/>`, "g");
  for (const match of xml.matchAll(pattern)) {
    const attrs = parseAttributes(match[1]);
    result.push({
      index: positiveInt(attrs.index, `${tag}.index`),
      sura: positiveInt(attrs.sura, `${tag}.sura`),
      aya: positiveInt(attrs.aya, `${tag}.aya`),
    });
  }
  return result;
}

export function parseTanzilMetadata(xml: string): TanzilMetadata {
  const rootMatch = xml.match(/<quran\s+([^>]*)>/);
  if (!rootMatch) throw new Error("Missing <quran> root element in metadata XML");
  const rootAttrs = parseAttributes(rootMatch[1]);
  if (rootAttrs.type !== "metadata" || rootAttrs.version !== "1.0") {
    throw new Error(`Unexpected metadata type/version: ${rootAttrs.type}/${rootAttrs.version}`);
  }
  if (!rootAttrs.license?.toLowerCase().includes("cc-by")) {
    throw new Error(`Missing CC BY license attribute in metadata XML: ${rootAttrs.license ?? "missing"}`);
  }

  const suras: SuraMeta[] = [];
  for (const match of xml.matchAll(/<sura\s+([^>]*?)\/>/g)) {
    const attrs = parseAttributes(match[1]);
    suras.push({
      index: positiveInt(attrs.index, "sura.index"),
      ayas: positiveInt(attrs.ayas, "sura.ayas"),
      start: nonNegativeInt(attrs.start, "sura.start"),
      name: attrs.name ?? "",
      tname: attrs.tname ?? "",
      ename: attrs.ename ?? "",
      type: attrs.type ?? "",
    });
  }

  return {
    version: rootAttrs.version,
    license: rootAttrs.license,
    suras,
    juzs: parseCoordinates(xml, "juz"),
    pages: parseCoordinates(xml, "page"),
  };
}

export function validateMetadataJsHeader(jsSource: string): void {
  if (!jsSource.includes("Quran Metadata (ver 1.0)")) {
    throw new Error("Missing Quran Metadata (ver 1.0) header in quran-data.js");
  }
  if (!jsSource.includes("Creative Commons Attribution 3.0")) {
    throw new Error("Missing Creative Commons Attribution 3.0 notice in quran-data.js");
  }
}

function validateBoundaries(
  items: Coordinate[],
  expectedCount: number,
  label: string,
  indexByCoord: ReadonlyMap<string, number>,
): void {
  if (items.length !== expectedCount) {
    throw new Error(`Expected ${expectedCount} ${label} entries, got ${items.length}`);
  }
  let previousPos = -1;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.index !== i + 1) {
      throw new Error(`Unexpected ${label} index at position ${i}: got ${item.index}`);
    }
    const coord = `${item.sura}:${item.aya}`;
    const pos = indexByCoord.get(coord);
    if (pos === undefined) {
      throw new Error(`${label} ${item.index} references unknown coordinate ${coord}`);
    }
    if (i === 0 && pos !== 0) {
      throw new Error(`${label} 1 must start at 1:1, got ${coord}`);
    }
    if (pos <= previousPos) {
      throw new Error(`${label} ${item.index} (${coord}) is not strictly after previous ${label}`);
    }
    previousPos = pos;
  }
}

export function validateTanzilCorpus(
  textRaw: string,
  xmlRaw: string,
  jsHeaderRaw?: string,
  expected: ExpectedCounts = defaultExpectedCounts,
) {
  const { verses } = parseTanzilText(textRaw);
  const metadata = parseTanzilMetadata(xmlRaw);
  if (jsHeaderRaw !== undefined) validateMetadataJsHeader(jsHeaderRaw);

  if (metadata.suras.length !== expected.surahs) {
    throw new Error(`Expected ${expected.surahs} surahs, got ${metadata.suras.length}`);
  }
  let expectedStart = 0;
  for (let i = 0; i < metadata.suras.length; i++) {
    const sura = metadata.suras[i];
    if (sura.index !== i + 1) {
      throw new Error(`Surah index out of order at position ${i}: got ${sura.index}`);
    }
    if (sura.start !== expectedStart) {
      throw new Error(`Surah ${sura.index} start mismatch: expected ${expectedStart}, got ${sura.start}`);
    }
    expectedStart += sura.ayas;
  }
  if (expectedStart !== expected.ayat) {
    throw new Error(`Metadata total ayat mismatch: expected ${expected.ayat}, got ${expectedStart}`);
  }
  if (verses.length !== expected.ayat) {
    throw new Error(`Text total ayat mismatch: expected ${expected.ayat}, got ${verses.length}`);
  }

  const indexByCoord = new Map<string, number>();
  let cursor = 0;
  for (const sura of metadata.suras) {
    for (let ayah = 1; ayah <= sura.ayas; ayah++) {
      const verse = verses[cursor];
      if (verse.surah !== sura.index || verse.ayah !== ayah) {
        throw new Error(`Order mismatch at index ${cursor}: expected ${sura.index}:${ayah}, got ${verse.surah}:${verse.ayah}`);
      }
      indexByCoord.set(`${sura.index}:${ayah}`, cursor);
      cursor++;
    }
  }

  validateBoundaries(metadata.juzs, expected.juzs, "juz", indexByCoord);
  validateBoundaries(metadata.pages, expected.pages, "page", indexByCoord);

  // Basmala verification follows Tanzil conventions without altering any verse text.
  // In Tanzil Uthmani v1.1, surahs 95 and 97 carry a leading shadda (U+0651) on Ba
  // per the documented upstream Basmala convention.
  const basmala = verses[0].text;
  const basmalaShaddaVariant = `\u0628\u0651${basmala.slice(1)}`;
  let basmalaPrefixedSurahs = 0;
  const basmalaVariantSurahs: number[] = [];
  for (const sura of metadata.suras) {
    if (sura.index === 1) continue;
    const firstVerse = verses[sura.start].text;
    const startsWithBasmala = firstVerse.startsWith(basmala);
    const startsWithVariant = (sura.index === 95 || sura.index === 97) && firstVerse.startsWith(basmalaShaddaVariant);
    if (sura.index === 9 && (startsWithBasmala || firstVerse.startsWith(basmalaShaddaVariant))) {
      throw new Error("Surah 9:1 must not start with Basmala");
    }
    if (startsWithBasmala) {
      basmalaPrefixedSurahs++;
    } else if (startsWithVariant) {
      basmalaPrefixedSurahs++;
      basmalaVariantSurahs.push(sura.index);
    }
  }

  const expectedPrefixed = expected.surahs >= 9 ? expected.surahs - 2 : Math.max(0, expected.surahs - 1);
  if (basmalaPrefixedSurahs !== expectedPrefixed) {
    throw new Error(
      `Expected ${expectedPrefixed} surahs (excluding 1 and 9) to start with Basmala, got ${basmalaPrefixedSurahs}`,
    );
  }

  return {
    counts: {
      surahs: metadata.suras.length,
      ayat: verses.length,
      juzs: metadata.juzs.length,
      pages: metadata.pages.length,
      basmalaPrefixedSurahs,
      basmalaVariantSurahs,
    },
    samples: {
      firstPage: metadata.pages[0],
      lastPage: metadata.pages[metadata.pages.length - 1],
      juz2Start: metadata.juzs[1] ?? null,
    },
  };
}

export type ManifestFileEntry = {
  path: string;
  url: string;
  bytes: number;
  sha256: string;
};

export function verifyManifestFiles(
  manifestFiles: ManifestFileEntry[],
  actualFiles: ReadonlyMap<string, Uint8Array>,
): void {
  for (const entry of manifestFiles) {
    const bytes = actualFiles.get(entry.path);
    if (!bytes) throw new Error(`Missing corpus file: ${entry.path}`);
    if (bytes.byteLength !== entry.bytes) {
      throw new Error(`Size mismatch for ${entry.path}: expected ${entry.bytes}, got ${bytes.byteLength}`);
    }
    const digest = sha256Hex(bytes);
    if (digest !== entry.sha256) {
      throw new Error(`SHA-256 mismatch for ${entry.path}`);
    }
  }
}
