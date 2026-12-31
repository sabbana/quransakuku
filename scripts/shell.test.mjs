import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const output = new URL("../out/", import.meta.url);
const read = (file) => readFileSync(new URL(file, output));

const routeFiles = new Map([
  ["/", "index.html"],
  ["/explore", "explore.html"],
  ["/library", "library.html"],
  ["/settings", "settings.html"],
]);

test("static pages expose the Indonesian shell, routes and installable manifest", () => {
  const html = read("index.html").toString();
  assert.match(html, /<html lang="id">/);
  assert.match(html, /<h1[^>]*>Qur’an Saku<\/h1>/);
  assert.match(html, /rel="manifest" href="\/manifest.webmanifest"/);
  for (const [route, file, heading] of [
    ["/explore", "explore.html", "Katalog terpublikasi"],
    ["/library", "library.html", "Ruang pribadi lokal"],
    ["/settings", "settings.html", "Tampilan &amp; preferensi"],
  ]) {
    const pageHtml = read(file).toString();
    assert.match(pageHtml, /<html lang="id">/);
    assert.match(pageHtml, new RegExp(`<h1[^>]*>${heading}<\\/h1>`), `Missing heading on ${route}`);
    assert.doesNotMatch(pageHtml, /DUMMY TEKS|dummy-edition|Prototipe Baca|tanzil-uthmani/);
  }
  assert.doesNotMatch(html, /DUMMY TEKS|dummy-edition|Prototipe Baca|tanzil-uthmani/);
  assert.equal(existsSync(new URL("reader-data.json", output)), false);
  assert.equal(existsSync(new URL("reader-sw.js", output)), false);
  assert.equal(existsSync(new URL("notes.mjs", output)), false);
  assert.equal(existsSync(new URL("history.mjs", output)), false);
  assert.equal(existsSync(new URL("library.mjs", output)), false);
  assert.equal(existsSync(new URL("library-search.mjs", output)), false);
  assert.equal(existsSync(new URL("arabic-search.mjs", output)), false);
  assert.equal(existsSync(new URL("library-backup.mjs", output)), false);
  assert.equal(existsSync(new URL("library-backup-panel.mjs", output)), false);
  assert.equal(existsSync(new URL("library-backup-preview.mjs", output)), false);
  assert.equal(existsSync(new URL("perpustakaan.html", output)), false);
  assert.equal(existsSync(new URL("pack.dummy.json", output)), false);
  assert.equal(existsSync(new URL("manifest.dummy.json", output)), false);
  assert.equal(existsSync(new URL(".local-corpus", output)), false);
  assert.equal(existsSync(new URL("quran-uthmani-numbered.txt", output)), false);
  assert.equal(existsSync(new URL("quran-data.xml", output)), false);
  assert.equal(existsSync(new URL("manifest.json", output)), false);
  assert.equal(existsSync(new URL("pack.json", output)), false);
  assert.equal(existsSync(new URL("pack.manifest.json", output)), false);
  assert.equal(existsSync(new URL("corpus-pack.json", output)), false);
  assert.equal(existsSync(new URL("corpus-pack-manifest.json", output)), false);
  assert.equal(existsSync(new URL("local-reader-sw.js", output)), false);
  assert.equal(existsSync(new URL("tokens.css", output)), false);
  assert.equal(existsSync(new URL("reader.css", output)), false);
  assert.equal(existsSync(new URL("preferences.mjs", output)), false);
  assert.equal(existsSync(new URL("storage.mjs", output)), false);
  assert.equal(existsSync(new URL("audio.mjs", output)), false);
  assert.equal(existsSync(new URL("audio-manifest.json", output)), false);
  assert.equal(existsSync(new URL("audio/fixture-qari-a.wav", output)), false);
  assert.equal(existsSync(new URL("audio/fixture-qari-b.wav", output)), false);
  assert.equal(existsSync(new URL("fonts/Amiri-Regular.ttf", output)), false);
  assert.equal(existsSync(new URL("fonts/ScheherazadeNew-Regular.ttf", output)), false);
  assert.equal(existsSync(new URL("fonts/NotoNaskhArabic.ttf", output)), false);

  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes), ["192x192", "512x512"]);
  for (const icon of manifest.icons) {
    const png = read(icon.src.slice(1));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
  }
});

test("service worker precaches the shell and skips private and cross-origin requests", async () => {
  const origin = "http://localhost:3000";
  const handlers = new Map();
  const cache = new Map();
  const oldNames = ["quran-saku-shell-old", "other-app"];
  const deleted = [];
  let claimed = false;
  runInNewContext(read("sw.js").toString(), {
    URL,
    self: {
      location: { origin },
      addEventListener: (type, handler) => handlers.set(type, handler),
      clients: { claim: async () => { claimed = true; } },
    },
    caches: {
      keys: async () => oldNames,
      delete: async (name) => deleted.push(name),
      open: async () => ({
        addAll: async (paths) => {
          for (const path of paths) {
            assert.equal(new URL(path, origin).origin, origin);
            cache.set(origin + path, read(routeFiles.get(path) ?? path.slice(1)));
          }
        },
        match: async (request) => cache.get(request.url),
      }),
    },
  });

  let result;
  const waitUntil = (promise) => { result = promise; };
  handlers.get("install")({ waitUntil });
  await result;
  handlers.get("activate")({ waitUntil });
  await result;
  assert.deepEqual(deleted, ["quran-saku-shell-old"]);
  assert.equal(claimed, true);

  const fetch = (url, method = "GET") => {
    result = undefined;
    handlers.get("fetch")({ request: { url, method }, respondWith: waitUntil });
    return result;
  };
  assert.deepEqual(await fetch(`${origin}/`), read("index.html"));
  assert.deepEqual(await fetch(`${origin}/explore`), read("explore.html"));
  assert.deepEqual(await fetch(`${origin}/library`), read("library.html"));
  assert.deepEqual(await fetch(`${origin}/settings`), read("settings.html"));
  const html = read("index.html").toString();
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    assert.ok(cache.has(origin + path), `Missing precached asset ${path}`);
  }
  assert.equal(fetch(`${origin}/editorial`), undefined);
  assert.equal(fetch(`${origin}/`, "POST"), undefined);
  assert.equal(fetch("https://example.test/"), undefined);
});
