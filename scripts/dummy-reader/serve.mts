import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import ts from "typescript";
import { verifyDummyPack } from "../pre-f02/pack.mts";
import { renderShellWorker } from "../render-shell-worker.mts";

const directory = new URL("./", import.meta.url);
const output = new URL("../../.pre-f02/", import.meta.url);
const bytes = await readFile(new URL("pack.dummy.json", output));
const manifestSource = await readFile(new URL("manifest.dummy.json", output), "utf8");
const manifest = JSON.parse(manifestSource);
const pack = await verifyDummyPack(new Uint8Array(bytes).buffer, manifest);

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

const routes = new Map([
  ["/", { type: "text/html", body: await readFile(new URL("index.html", directory), "utf8") }],
  ["/perpustakaan", { type: "text/html", body: await readFile(new URL("library.html", directory), "utf8") }],
  ["/reader.css", { type: "text/css", body: await readFile(new URL("reader.css", directory), "utf8") }],
  ["/library.mjs", { type: "text/javascript", body: await browserModule("library.mts") }],
  ["/library-backup-panel.mjs", { type: "text/javascript", body: await browserModule("library-backup-panel.mts") }],
  ["/library-backup-preview.mjs", { type: "text/javascript", body: await browserModule("library-backup-preview.mts") }],
  ["/library-backup.mjs", { type: "text/javascript", body: await browserModule("library-backup.mts") }],
  ["/library-search.mjs", { type: "text/javascript", body: await browserModule("library-search.mts") }],
  ["/reader.mjs", { type: "text/javascript", body: await browserModule("reader.mts") }],
  ["/reader-offline.mjs", { type: "text/javascript", body: await browserModule("reader-offline.mts") }],
  ["/navigation.mjs", { type: "text/javascript", body: await browserModule("navigation.mts") }],
  ["/bookmarks.mjs", { type: "text/javascript", body: await browserModule("bookmarks.mts") }],
  ["/history.mjs", { type: "text/javascript", body: await browserModule("history.mts") }],
  ["/history-panel.mjs", { type: "text/javascript", body: await browserModule("history-panel.mts") }],
  ["/note-editor.mjs", { type: "text/javascript", body: await browserModule("note-editor.mts") }],
  ["/notes.mjs", { type: "text/javascript", body: await browserModule("notes.mts") }],
  ["/pre-f02/offline.mjs", { type: "text/javascript", body: await browserModule("../pre-f02/offline.mts") }],
  ["/pre-f02/pack.mjs", { type: "text/javascript", body: await browserModule("../pre-f02/pack.mts") }],
]);
const routesWithData = new Map<string, { type: string; body: string | Buffer }>([
  ...routes,
  ["/reader-sw.js", { type: "text/javascript", body: renderShellWorker("quran-saku-dummy-reader-", new Map(
    Array.from(routes, ([path, asset]) => [path, asset.body]),
  )) }],
  ["/reader-data.json", { type: "application/json", body: JSON.stringify(pack) }],
  ["/pack.dummy.json", { type: "application/json", body: bytes }],
  ["/manifest.dummy.json", { type: "application/json", body: manifestSource }],
]);

const host = "127.0.0.1";
const port = 3001;
createServer((request, response) => {
  const route = request.method === "GET" && routesWithData.get(request.url ?? "");
  if (!route) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": `${route.type}; charset=utf-8`, "Cache-Control": "no-store" });
  response.end(route.body);
}).listen(port, host, () => {
  console.log(`Prototipe reader dummy: http://${host}:${port}/`);
});
