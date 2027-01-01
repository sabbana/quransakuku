import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const output = new URL("../out/", import.meta.url);
const read = (file) => readFileSync(new URL(file, output));

const routeFiles = new Map([
  ["/", "index.html"],
  ["/quran", "quran.html"],
  ["/quran/baca", "quran/baca.html"],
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
    ["/quran", "quran.html", "Daftar 114 Surah"],
    ["/explore", "explore.html", "Katalog visual ilustrasi"],
    ["/library", "library.html", "Ruang pribadi lokal"],
    ["/settings", "settings.html", "Tampilan &amp; preferensi"],
  ]) {
    const pageHtml = read(file).toString();
    assert.match(pageHtml, /<html lang="id">/);
    assert.match(pageHtml, new RegExp(`<h1[^>]*>${heading}<\\/h1>`), `Missing heading on ${route}`);
    assert.doesNotMatch(pageHtml, /DUMMY TEKS|dummy-edition|Prototipe Baca|tanzil-uthmani/);
  }
  assert.match(read("quran/baca.html").toString(), /<html lang="id">/);
  assert.doesNotMatch(read("quran/baca.html").toString(), /DUMMY TEKS|dummy-edition|Prototipe Baca|tanzil-uthmani/);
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
  for (const [fontFile, licenseFile] of [
    ["fonts/Amiri-Regular.ttf", "fonts/Amiri-OFL.txt"],
    ["fonts/ScheherazadeNew-Regular.ttf", "fonts/ScheherazadeNew-OFL.txt"],
    ["fonts/NotoNaskhArabic.ttf", "fonts/NotoNaskhArabic-OFL.txt"],
  ]) {
    assert.ok(read(fontFile).byteLength > 50_000, `Missing or invalid font ${fontFile}`);
    assert.match(read(licenseFile).toString(), /SIL Open Font License, Version 1\.1/);
  }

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
  assert.deepEqual(await fetch(`${origin}/quran`), read("quran.html"));
  assert.deepEqual(await fetch(`${origin}/quran/baca`), read("quran/baca.html"));
  assert.deepEqual(await fetch(`${origin}/explore`), read("explore.html"));
  assert.deepEqual(await fetch(`${origin}/library`), read("library.html"));
  assert.deepEqual(await fetch(`${origin}/settings`), read("settings.html"));
  const html = read("index.html").toString();
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    assert.ok(cache.has(origin + path), `Missing precached asset ${path}`);
  }
  assert.equal(fetch(`${origin}/editorial`), undefined);
  assert.equal(fetch(`${origin}/_headers`), undefined);
  assert.equal(fetch(`${origin}/`, "POST"), undefined);
  assert.equal(fetch("https://example.test/"), undefined);
});

function parseCloudflareHeaders(content) {
  const rules = [];
  let current = null;
  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t")) {
      current = { path: trimmed, lines: [] };
      rules.push(current);
      continue;
    }
    assert.ok(current, `Header line appeared before path rule: ${rawLine}`);
    current.lines.push(trimmed);
  }
  return rules;
}

test("Cloudflare Pages _headers defines security headers and detached cache rules", () => {
  const publicHeaders = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
  const outHeaders = read("_headers").toString();
  assert.equal(outHeaders, publicHeaders);

  const rules = parseCloudflareHeaders(outHeaders);
  const byPath = new Map(rules.map((rule, index) => [rule.path, { ...rule, index }]));

  const globalRule = byPath.get("/*");
  assert.ok(globalRule, "Missing global /* rule");
  assert.equal(globalRule.index, 0, "/* rule must appear first so narrower rules can detach headers");
  assert.ok(globalRule.lines.includes("X-Content-Type-Options: nosniff"));
  assert.ok(globalRule.lines.includes("Referrer-Policy: strict-origin-when-cross-origin"));
  assert.ok(globalRule.lines.includes("X-Frame-Options: DENY"));
  assert.ok(globalRule.lines.includes("Cross-Origin-Opener-Policy: same-origin"));
  assert.ok(globalRule.lines.some((line) => line.startsWith("Permissions-Policy:")));
  assert.ok(globalRule.lines.includes("Cache-Control: public, max-age=0, must-revalidate"));

  const csp = globalRule.lines.find((line) => line.startsWith("Content-Security-Policy:"));
  assert.ok(csp, "Missing Content-Security-Policy");
  for (const directive of [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "connect-src 'self' https://equran.id",
    "media-src 'self' https://cdn.equran.id",
    "font-src 'self'",
    "worker-src 'self'",
  ]) {
    assert.ok(csp.includes(directive), `CSP missing directive: ${directive}`);
  }
  assert.doesNotMatch(csp, /fonts\.googleapis\.com|fonts\.gstatic\.com/);

  for (const [path, expectedCache] of [
    ["/sw.js", "Cache-Control: no-cache, no-store, must-revalidate"],
    ["/manifest.webmanifest", "Cache-Control: public, max-age=3600, must-revalidate"],
    ["/_next/static/*", "Cache-Control: public, max-age=31536000, immutable"],
    ["/fonts/*", "Cache-Control: public, max-age=604800, immutable"],
    ["/media/*", "Cache-Control: public, max-age=604800, immutable"],
    ["/icon-*.png", "Cache-Control: public, max-age=86400"],
  ]) {
    const rule = byPath.get(path);
    assert.ok(rule, `Missing rule for ${path}`);
    assert.ok(rule.index > globalRule.index, `${path} must appear after /*`);
    assert.equal(rule.lines[0], "! Cache-Control", `${path} must detach Cache-Control with single space`);
    assert.equal(rule.lines[1], expectedCache, `Unexpected Cache-Control for ${path}`);
  }

  for (const line of outHeaders.split(/\r?\n/)) {
    assert.ok(line.length <= 2000, "Cloudflare Pages header line exceeds 2000-character limit");
  }
  assert.doesNotMatch(read("sw.js").toString(), /"_headers"/);
  assert.doesNotMatch(read("sw.js").toString(), /"\/media\//);
});
