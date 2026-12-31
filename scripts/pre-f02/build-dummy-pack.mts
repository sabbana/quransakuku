import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createDummyManifest } from "./pack.mts";

const file = await readFile(new URL("fixture.json", import.meta.url));
const bytes = new Uint8Array(file).buffer;
const manifest = await createDummyManifest(bytes);
const output = new URL("../../.pre-f02/", import.meta.url);

await mkdir(output, { recursive: true });
await writeFile(new URL("pack.dummy.json", output), file);
await writeFile(new URL("manifest.dummy.json", output), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`DUMMY ONLY: .pre-f02/pack.dummy.json and manifest.dummy.json (v${manifest.version})`);
