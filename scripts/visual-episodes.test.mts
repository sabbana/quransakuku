import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  VISUAL_EPISODES,
  type VisualEpisodeItem,
  computeEpisodeProgress,
  computeEpisodeSceneIndex,
  filterDraftEpisodes,
  findDraftEpisodeForVerse,
  findPublishedEpisodeForVerse,
  formatEpisodeRange,
  getEpisodeThumbnailUrl,
  getEpisodeVersePosition,
  isDraftComplete,
  isSafeMediaUrl,
  isValidPublishedEpisode,
  listDraftEpisodes,
  listPublishedEpisodes,
  resolveDisplayAsset,
} from "../app/lib/visual-episodes.ts";

test("default catalog keeps pilot episodes as drafts with zero fake published media", () => {
  assert.equal(listPublishedEpisodes().length, 0);
  const drafts = listDraftEpisodes();
  assert.deepEqual(
    drafts.map((d) => d.id),
    [
      "poc-anbiya-21-33",
      "poc-rahman-55-19-20",
      "poc-mulk-67-3-4",
      "poc-naba-78-6-16",
      "poc-ghasyiyah-88-17-20",
    ],
  );
  assert.equal(findPublishedEpisodeForVerse(21, 33), null);
  assert.equal(findPublishedEpisodeForVerse(55, 19), null);
  assert.equal(findPublishedEpisodeForVerse(67, 3), null);
  assert.equal(findPublishedEpisodeForVerse(78, 6), null);
  assert.equal(findPublishedEpisodeForVerse(88, 17), null);
  assert.equal(findDraftEpisodeForVerse(21, 33)?.id, "poc-anbiya-21-33");
  assert.equal(findDraftEpisodeForVerse(55, 19)?.id, "poc-rahman-55-19-20");
  assert.equal(findDraftEpisodeForVerse(55, 20)?.id, "poc-rahman-55-19-20");
  assert.equal(findDraftEpisodeForVerse(67, 1)?.id, "poc-mulk-67-3-4");
  assert.equal(findDraftEpisodeForVerse(67, 3)?.id, "poc-mulk-67-3-4");
  assert.equal(findDraftEpisodeForVerse(67, 5)?.id, "poc-mulk-67-3-4");
  assert.equal(findDraftEpisodeForVerse(67, 6), null);
  assert.equal(findDraftEpisodeForVerse(78, 5), null);
  assert.equal(findDraftEpisodeForVerse(78, 6)?.id, "poc-naba-78-6-16");
  assert.equal(findDraftEpisodeForVerse(78, 12)?.id, "poc-naba-78-6-16");
  assert.equal(findDraftEpisodeForVerse(78, 16)?.id, "poc-naba-78-6-16");
  assert.equal(findDraftEpisodeForVerse(78, 17), null);
  assert.equal(findDraftEpisodeForVerse(88, 16), null);
  assert.equal(findDraftEpisodeForVerse(88, 17)?.id, "poc-ghasyiyah-88-17-20");
  assert.equal(findDraftEpisodeForVerse(88, 20)?.id, "poc-ghasyiyah-88-17-20");
  assert.equal(findDraftEpisodeForVerse(88, 21), null);
  assert.equal(findDraftEpisodeForVerse(2, 255), null);
  for (const episode of VISUAL_EPISODES) {
    assert.equal(episode.manifest, undefined);
    assert.ok(episode.scenes.length >= 3);
  }
});

test("isSafeMediaUrl accepts relative paths and https only", () => {
  assert.equal(isSafeMediaUrl("/media/anbiya-still.webp"), true);
  assert.equal(isSafeMediaUrl("https://media.example.test/anbiya.mp4"), true);
  assert.equal(isSafeMediaUrl("http://media.example.test/anbiya.mp4"), false);
  assert.equal(isSafeMediaUrl("//evil.example/anbiya.mp4"), false);
  assert.equal(isSafeMediaUrl("javascript:alert(1)"), false);
  assert.equal(isSafeMediaUrl(""), false);
});

test("published episode validation enforces embeddedText=false, still fallback and safe URLs", () => {
  const validPublished: VisualEpisodeItem = {
    ...VISUAL_EPISODES[0],
    id: "fixture-published",
    status: "published",
    manifest: {
      contentId: "fixture-published",
      contentVersion: "1.0.0",
      defaultAssetId: "motion-1",
      assets: [
        {
          id: "still-1",
          kind: "still",
          url: "https://media.example.test/still-1.webp",
          label: "Visualisasi tidak berskala",
          embeddedText: false,
        },
        {
          id: "motion-1",
          kind: "motion-with-still-fallback",
          url: "https://media.example.test/motion-1.mp4",
          stillFallbackId: "still-1",
          label: "Visualisasi tidak berskala",
          embeddedText: false,
        },
      ],
    },
  };

  const manifest = validPublished.manifest;
  assert.ok(manifest);
  assert.equal(isValidPublishedEpisode(validPublished), true);
  assert.equal(findPublishedEpisodeForVerse(21, 33, [validPublished])?.id, "fixture-published");
  assert.equal(resolveDisplayAsset(manifest, false)?.id, "motion-1");
  assert.equal(resolveDisplayAsset(manifest, true)?.id, "still-1");

  const missingFallback: VisualEpisodeItem = {
    ...validPublished,
    manifest: { ...manifest, assets: [manifest.assets[1]] },
  };
  assert.equal(isValidPublishedEpisode(missingFallback), false);

  const unsafeUrl: VisualEpisodeItem = {
    ...validPublished,
    manifest: {
      ...manifest,
      assets: [
        { ...manifest.assets[0], url: "http://insecure.example/still.webp" },
        manifest.assets[1],
      ],
    },
  };
  assert.equal(isValidPublishedEpisode(unsafeUrl), false);
});

test("ScenePreviewStage embeds zero text elements inside SVG frames (BR03)", () => {
  const source = readFileSync(new URL("../app/components/ScenePreviewStage.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /<text\b/i);
  assert.doesNotMatch(source, /<tspan\b/i);
});

test("all draft POC still manifests match SHA-256 and stay draft", () => {
  for (const [folder, episode, expectedCount] of [
    ["anbiya-21-33", VISUAL_EPISODES[0], 5],
    ["rahman-55-19-20", VISUAL_EPISODES[1], 5],
    ["mulk-67-3-4", VISUAL_EPISODES[2], 5],
    ["naba-78-6-16", VISUAL_EPISODES[3], 6],
    ["ghasyiyah-88-17-20", VISUAL_EPISODES[4], 4],
  ] as const) {
    const manifestUrl = new URL(`../public/media/${folder}/manifest.json`, import.meta.url);
    const manifest = JSON.parse(readFileSync(manifestUrl, "utf8")) as {
      status: string;
      assets: Array<{ id: string; file: string; bytes: number; sha256: string; embedded_text: boolean }>;
    };
    assert.equal(manifest.status, "draft");
    assert.equal(manifest.assets.length, expectedCount);
    for (const asset of manifest.assets) {
      assert.equal(asset.embedded_text, false);
      const bytes = readFileSync(new URL(`../public/media/${folder}/${asset.file}`, import.meta.url));
      assert.equal(bytes.byteLength, asset.bytes, `Byte size mismatch for ${folder}/${asset.file}`);
      const digest = createHash("sha256").update(bytes).digest("hex");
      assert.equal(digest, asset.sha256, `SHA-256 mismatch for ${folder}/${asset.file}`);
    }
    for (const scene of episode.scenes) {
      assert.ok(scene.previewImageUrl?.startsWith(`/media/${folder}/`));
    }
  }
});

test("Ken Burns, cross-fade and theater mode honor reduced motion and focus restore", () => {
  const stageSource = readFileSync(
    new URL("../app/components/ScenePreviewStage.tsx", import.meta.url),
    "utf8",
  );
  const css = readFileSync(new URL("../app/styles/components.css", import.meta.url), "utf8");

  assert.match(stageSource, /showModal\(\)/);
  assert.match(stageSource, /onCancel/);
  assert.match(stageSource, /theaterOpenerRef\.current\?\.focus\(\)/);
  assert.match(stageSource, /Mode teater/);
  assert.match(stageSource, /qs-still-layer/);
  assert.match(stageSource, /qs-kb-active/);

  assert.match(css, /@keyframes qs-kb-drift-1/);
  assert.match(css, /\.qs-still-layer\s*\{[^}]*transition:\s*opacity/);

  const reducedBlock = css.match(/@media \(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedBlock, "Missing prefers-reduced-motion block");
  assert.match(reducedBlock[1], /\.qs-still-layer/);
  assert.match(reducedBlock[1], /\.qs-kb-active/);
  assert.match(reducedBlock[1], /animation:\s*none;/);
  assert.match(reducedBlock[1], /transform:\s*none;/);
  assert.match(reducedBlock[1], /\.qs-passage-fill/);
});

test("passage-based helpers format ranges, track verse positions and map scenes seamlessly", () => {
  assert.equal(formatEpisodeRange(VISUAL_EPISODES[0]), "21:33");
  assert.equal(formatEpisodeRange(VISUAL_EPISODES[1]), "55:19–20");
  assert.equal(formatEpisodeRange(VISUAL_EPISODES[2]), "67:1–5");
  assert.equal(formatEpisodeRange(VISUAL_EPISODES[3]), "78:6–16");
  assert.equal(formatEpisodeRange(VISUAL_EPISODES[4]), "88:17–20");

  assert.deepEqual(getEpisodeVersePosition(VISUAL_EPISODES[0], 33), {
    verseIndex: 1,
    totalVerses: 1,
    label: "Ayat 33 · episode 1 ayat",
  });
  assert.deepEqual(getEpisodeVersePosition(VISUAL_EPISODES[1], 19), {
    verseIndex: 1,
    totalVerses: 2,
    label: "Ayat 19 · 1 dari 2 dalam episode",
  });
  assert.deepEqual(getEpisodeVersePosition(VISUAL_EPISODES[1], 20), {
    verseIndex: 2,
    totalVerses: 2,
    label: "Ayat 20 · 2 dari 2 dalam episode",
  });
  // Clamps out-of-range inputs safely
  assert.equal(getEpisodeVersePosition(VISUAL_EPISODES[1], 99).verseIndex, 2);

  // Ar-Rahman 55:19–20 (5 scenes across 2 verses) progresses smoothly without resetting
  assert.equal(computeEpisodeProgress(VISUAL_EPISODES[1], 19, 0), 0);
  assert.equal(computeEpisodeProgress(VISUAL_EPISODES[1], 20, 0), 0.5);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[1], 19, 0), 0);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[1], 19, 0.5), 1);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[1], 20, 0), 2);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[1], 20, 0.5), 3);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[1], 20, 0.99), 4);

  // Al-Mulk 67:1–5 (5 scenes across 5 verses) maps 1:1 per ayah cleanly
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[2], 1, 0), 0);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[2], 2, 0), 1);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[2], 3, 0), 2);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[2], 4, 0), 3);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[2], 5, 0), 4);
  assert.equal(getEpisodeVersePosition(VISUAL_EPISODES[2], 3).label, "Ayat 3 · 3 dari 5 dalam episode");

  // An-Naba 78:6–16 (6 scenes across 11 verses) progresses monotonically from opening to closing
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[3], 6, 0), 0);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[3], 11, 0), 2);
  assert.equal(computeEpisodeSceneIndex(VISUAL_EPISODES[3], 16, 0.9), 5);
  assert.equal(getEpisodeVersePosition(VISUAL_EPISODES[3], 6).label, "Ayat 6 · 1 dari 11 dalam episode");

  // WatchStage keeps ScenePreviewStage mounted across ayahs in the same episode via key={draft.id}
  const watchSource = readFileSync(new URL("../app/components/WatchStage.tsx", import.meta.url), "utf8");
  assert.match(watchSource, /key=\{draft\.id\}/);
  assert.match(watchSource, /computeEpisodeSceneIndex/);
  assert.match(watchSource, /prevEpisodeIdRef/);

  const exploreSource = readFileSync(
    new URL("../app/components/ExploreCatalog.tsx", import.meta.url),
    "utf8",
  );
  assert.match(exploreSource, /formatEpisodeRange\(episode\)/);
});

test("explore draft helpers resolve thumbnails, completeness and combined filters", () => {
  assert.equal(
    getEpisodeThumbnailUrl(VISUAL_EPISODES[0]),
    "/media/anbiya-21-33/scene-01-earth-day-night.jpg",
  );
  assert.equal(
    getEpisodeThumbnailUrl(VISUAL_EPISODES[4]),
    "/media/ghasyiyah-88-17-20/scene-01-desert-camel.jpg",
  );
  assert.equal(getEpisodeThumbnailUrl({ scenes: [] }), null);
  assert.equal(
    getEpisodeThumbnailUrl({
      scenes: [{ order: 1, title: "x", focus: "x", guard: "x", previewImageUrl: "http://bad.test/a.jpg" }],
    }),
    null,
  );

  assert.equal(isDraftComplete(VISUAL_EPISODES[0]), true);
  assert.equal(isDraftComplete(VISUAL_EPISODES[2]), true);
  assert.equal(isDraftComplete(VISUAL_EPISODES[3]), true);
  assert.equal(isDraftComplete(VISUAL_EPISODES[4]), true);
  assert.equal(isDraftComplete({ scenes: VISUAL_EPISODES[4].scenes.slice(0, 3), expectedSceneCount: 4 }), false);

  assert.equal(filterDraftEpisodes(VISUAL_EPISODES, { category: "all", completeness: "all" }).length, 5);
  assert.deepEqual(
    filterDraftEpisodes(VISUAL_EPISODES, { category: "kosmos", completeness: "all" }).map((e) => e.id),
    ["poc-anbiya-21-33", "poc-mulk-67-3-4"],
  );
  assert.deepEqual(
    filterDraftEpisodes(VISUAL_EPISODES, { category: "alam", completeness: "all" }).map((e) => e.id),
    ["poc-rahman-55-19-20", "poc-naba-78-6-16"],
  );
  assert.deepEqual(
    filterDraftEpisodes(VISUAL_EPISODES, { category: "gurun", completeness: "all" }).map((e) => e.id),
    ["poc-ghasyiyah-88-17-20"],
  );
  assert.equal(
    filterDraftEpisodes(VISUAL_EPISODES, { category: "all", completeness: "complete" }).length,
    5,
  );
  assert.equal(
    filterDraftEpisodes(VISUAL_EPISODES, { category: "all", completeness: "partial" }).length,
    0,
  );
  assert.equal(
    filterDraftEpisodes(
      [{ ...VISUAL_EPISODES[4], scenes: VISUAL_EPISODES[4].scenes.slice(0, 3), expectedSceneCount: 4 }],
      { category: "gurun", completeness: "partial" },
    ).length,
    1,
  );

  const sectionSource = readFileSync(
    new URL("../app/components/ExploreDraftSection.tsx", import.meta.url),
    "utf8",
  );
  assert.match(sectionSource, /aria-pressed/);
  assert.match(sectionSource, /loading="lazy"/);
  assert.match(sectionSource, /formatEpisodeRange\(episode\)/);
});
