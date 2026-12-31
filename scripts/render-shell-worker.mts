import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function renderShellWorker(cachePrefix: string, assets: ReadonlyMap<string, string | Uint8Array>) {
  const worker = readFileSync(new URL("./service-worker.js", import.meta.url), "utf8");
  const paths = JSON.stringify([...assets.keys()]);
  const hash = createHash("sha256").update(worker).update(paths);
  for (const body of assets.values()) hash.update(body);
  return `const cachePrefix = ${JSON.stringify(cachePrefix)};\n` +
    `const cacheName = cachePrefix + "${hash.digest("hex")}";\n` +
    `const paths = ${paths};\n` + worker;
}
