import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createDummyManifest, verifyDummyPack } from "./pack.mts";

const fixtureText = readFileSync(new URL("fixture.json", import.meta.url), "utf8");
const encode = (text: string) => new TextEncoder().encode(text).buffer;
const fixture = () => JSON.parse(fixtureText);

test("a dummy pack preserves record text and maps page and juz boundaries", async () => {
  const bytes = encode(fixtureText);
  const manifest = await createDummyManifest(bytes);
  const pack = await verifyDummyPack(bytes, manifest);
  assert.deepEqual(pack.records, fixture().records);
  assert.deepEqual(pack.navigation, {
    "1:1": { page: 1, juz: 1 },
    "1:2": { page: 2, juz: 1 },
    "2:1": { page: 2, juz: 2 },
    "2:2": { page: 3, juz: 2 },
  });
});

test("checksum, length and version mismatches are rejected", async () => {
  const bytes = encode(fixtureText);
  const manifest = await createDummyManifest(bytes);
  const corrupted = encode(fixtureText.replace("TEKS", "DATA"));
  await assert.rejects(verifyDummyPack(corrupted, manifest), /checksum mismatch/);
  await assert.rejects(verifyDummyPack(bytes.slice(0, -1), manifest), /pack size/);
  await assert.rejects(verifyDummyPack(bytes, { ...manifest, version: 2 }), /version mismatch/);
});

test("invalid ordering, counts, boundaries and content are rejected before packaging", async () => {
  const input = fixture();
  for (const [value, error] of [
    [{ ...input, kind: "release" }, /Only labeled dummy/],
    [{ ...input, verseCounts: [2, 3] }, /Invalid verse counts/],
    [{ ...input, records: [...input.records].reverse() }, /Invalid verse order/],
    [{ ...input, pageStarts: ["1:1", "2:2", "1:2"] }, /Invalid page boundary/],
    [{ ...input, juzStarts: ["1:1", "3:1"] }, /Invalid juz boundary/],
    [{ ...input, records: [{ ...input.records[0], text: "Unlabeled" }, ...input.records.slice(1)] }, /Invalid dummy text/],
  ] as const) {
    await assert.rejects(createDummyManifest(encode(JSON.stringify(value))), error);
  }
});
