import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import ts from "typescript";
import { sha256Hex } from "../local-corpus/validate.mts";
import { renderShellWorker } from "../render-shell-worker.mts";

const directory = new URL("./", import.meta.url);
const corpusDir = new URL("../../.local-corpus/", import.meta.url);

const packBytes = new Uint8Array(await readFile(new URL("pack.json", corpusDir)));
const packManifestSource = await readFile(new URL("pack.manifest.json", corpusDir), "utf8");
const packManifest = JSON.parse(packManifestSource) as {
  packFile: string;
  bytes: number;
  sha256: string;
};

if (packBytes.byteLength !== packManifest.bytes || sha256Hex(packBytes) !== packManifest.sha256) {
  throw new Error("Checksum .local-corpus/pack.json tidak cocok dengan pack.manifest.json.");
}

async function browserModule(file: string) {
  const source = await readFile(new URL(file, directory), "utf8");
  return ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      rewriteRelativeImportExtensions: true,
    },
  }).outputText;
}

const shellRoutes = new Map<string, { type: string; body: string | Uint8Array }>([
  ["/", { type: "text/html", body: await readFile(new URL("index.html", directory), "utf8") }],
  ["/perpustakaan", { type: "text/html", body: await readFile(new URL("library.html", directory), "utf8") }],
  ["/reader.css", { type: "text/css", body: await readFile(new URL("reader.css", directory), "utf8") }],
  ["/reader.mjs", { type: "text/javascript", body: await browserModule("reader.mts") }],
  ["/library.mjs", { type: "text/javascript", body: await browserModule("library.mts") }],
  ["/library-backup-panel.mjs", { type: "text/javascript", body: await browserModule("library-backup-panel.mts") }],
  ["/library-backup-preview.mjs", { type: "text/javascript", body: await browserModule("library-backup-preview.mts") }],
  ["/library-backup.mjs", { type: "text/javascript", body: await browserModule("library-backup.mts") }],
  ["/library-search.mjs", { type: "text/javascript", body: await browserModule("library-search.mts") }],
  ["/arabic-search.mjs", { type: "text/javascript", body: await browserModule("arabic-search.mts") }],
  ["/navigation.mjs", { type: "text/javascript", body: await browserModule("navigation.mts") }],
  ["/preferences.mjs", { type: "text/javascript", body: await browserModule("preferences.mts") }],
  ["/storage.mjs", { type: "text/javascript", body: await browserModule("storage.mts") }],
  ["/fonts/Amiri-Regular.ttf", { type: "font/ttf", body: new Uint8Array(await readFile(new URL("fonts/Amiri-Regular.ttf", directory))) }],
  ["/fonts/ScheherazadeNew-Regular.ttf", { type: "font/ttf", body: new Uint8Array(await readFile(new URL("fonts/ScheherazadeNew-Regular.ttf", directory))) }],
  ["/fonts/NotoNaskhArabic.ttf", { type: "font/ttf", body: new Uint8Array(await readFile(new URL("fonts/NotoNaskhArabic.ttf", directory))) }],
  ["/fonts/Amiri-OFL.txt", { type: "text/plain", body: await readFile(new URL("fonts/Amiri-OFL.txt", directory), "utf8") }],
  ["/fonts/ScheherazadeNew-OFL.txt", { type: "text/plain", body: await readFile(new URL("fonts/ScheherazadeNew-OFL.txt", directory), "utf8") }],
  ["/fonts/NotoNaskhArabic-OFL.txt", { type: "text/plain", body: await readFile(new URL("fonts/NotoNaskhArabic-OFL.txt", directory), "utf8") }],
]);

const routes = new Map<string, { type: string; body: string | Uint8Array }>([
  ...shellRoutes,
  [
    "/local-reader-sw.js",
    {
      type: "text/javascript",
      body: renderShellWorker(
        "quran-saku-local-reader-",
        new Map(Array.from(shellRoutes, ([path, asset]) => [path, asset.body])),
      ),
    },
  ],
  ["/corpus-pack.json", { type: "application/json", body: packBytes }],
  ["/corpus-pack-manifest.json", { type: "application/json", body: packManifestSource }],
]);

const host = "127.0.0.1";
const port = 3002;
createServer((request, response) => {
  const route = request.method === "GET" && routes.get(request.url ?? "");
  if (!route) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": `${route.type}; charset=utf-8`, "Cache-Control": "no-store" });
  response.end(route.body);
}).listen(port, host, () => {
  console.log(`Reader lokal Tanzil (ADR 004): http://${host}:${port}/`);
});
