type Verse = { surah: number; ayah: number; text: string; reference: string };

export type DummyPack = {
  kind: "dummy";
  edition: "dummy-edition";
  version: number;
  records: Verse[];
  navigation: Record<string, { page: number; juz: number }>;
};

export type DummyManifest = Pick<DummyPack, "kind" | "edition" | "version"> & {
  bytes: number;
  sha256: string;
};

function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Invalid ${label}`);
  }
  return value as Record<string, unknown>;
}

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function mapStarts(starts: unknown, ids: string[], label: string): number[] {
  if (!Array.isArray(starts) || starts.length === 0 || starts[0] !== ids[0]) {
    throw new Error(`Invalid ${label} starts`);
  }
  const positions = new Map(ids.map((id, index) => [id, index]));
  let previous = -1;
  const boundaries = starts.map((id) => {
    const position = typeof id === "string" ? positions.get(id) : undefined;
    if (position === undefined || position <= previous) {
      throw new Error(`Invalid ${label} boundary`);
    }
    previous = position;
    return position;
  });
  let partition = 0;
  return ids.map((_, index) => {
    if (index === boundaries[partition + 1]) partition++;
    return partition + 1;
  });
}

function parsePack(bytes: ArrayBuffer): DummyPack {
  const value = object(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), "pack");
  const { kind, edition, version, verseCounts, records } = value;
  if (kind !== "dummy" || edition !== "dummy-edition" || !positiveInteger(version)) {
    throw new Error("Only labeled dummy packs are supported");
  }
  if (!Array.isArray(verseCounts) || verseCounts.length === 0 ||
      !verseCounts.every(positiveInteger) || !Array.isArray(records) ||
      verseCounts.reduce((total, count) => total + count, 0) !== records.length) {
    throw new Error("Invalid verse counts");
  }

  let index = 0;
  const ids: string[] = [];
  const verses = verseCounts.flatMap((count, chapter) =>
    Array.from({ length: count }, (_, entry) => {
      const surah = chapter + 1;
      const ayah = entry + 1;
      const id = `${surah}:${ayah}`;
      const record = object(records[index++], "verse");
      if (record.surah !== surah || record.ayah !== ayah) {
        throw new Error(`Invalid verse order at ${id}`);
      }
      const { text, reference } = record;
      if (text !== `DUMMY TEKS ${id}` || reference !== `DUMMY REFERENSI ${id}`) {
        throw new Error(`Invalid dummy text at ${id}`);
      }
      ids.push(id);
      return { surah, ayah, text, reference };
    }),
  );

  const pages = mapStarts(value.pageStarts, ids, "page");
  const juz = mapStarts(value.juzStarts, ids, "juz");
  const navigation = Object.fromEntries(ids.map((id, i) => [id, { page: pages[i], juz: juz[i] }]));
  return { kind, edition, version, records: verses, navigation };
}

async function checksum(bytes: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function createDummyManifest(bytes: ArrayBuffer): Promise<DummyManifest> {
  const { kind, edition, version } = parsePack(bytes);
  return { kind, edition, version, bytes: bytes.byteLength, sha256: await checksum(bytes) };
}

export async function verifyDummyPack(bytes: ArrayBuffer, input: unknown): Promise<DummyPack> {
  const manifest = object(input, "manifest");
  if (manifest.kind !== "dummy" || manifest.edition !== "dummy-edition" ||
      !positiveInteger(manifest.version) || manifest.bytes !== bytes.byteLength ||
      typeof manifest.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(manifest.sha256)) {
    throw new Error("Invalid dummy manifest or pack size");
  }
  if (await checksum(bytes) !== manifest.sha256) {
    throw new Error("Dummy pack checksum mismatch");
  }
  const pack = parsePack(bytes);
  if (pack.version !== manifest.version) throw new Error("Dummy pack version mismatch");
  return pack;
}
