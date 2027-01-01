import { globSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { renderShellWorker } from "./render-shell-worker.mts";

const output = new URL("../out/", import.meta.url);
const routeFiles = new Map([
  ["/", "index.html"],
  ["/quran", "quran.html"],
  ["/quran/baca", "quran/baca.html"],
  ["/explore", "explore.html"],
  ["/library", "library.html"],
  ["/settings", "settings.html"],
]);

const assets = [
  ...routeFiles.keys(),
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  ...globSync("fonts/*", { cwd: output })
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => statSync(new URL(path, output)).isFile())
    .map((path) => `/${path}`)
    .sort(),
  ...globSync("_next/static/**/*", { cwd: output })
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => statSync(new URL(path, output)).isFile())
    .map((path) => `/${path}`)
    .sort(),
];

writeFileSync(
  new URL("sw.js", output),
  renderShellWorker(
    "quran-saku-shell-",
    new Map(
      assets.map((path) => [
        path,
        readFileSync(new URL(routeFiles.get(path) ?? path.slice(1), output)),
      ]),
    ),
  ),
);
