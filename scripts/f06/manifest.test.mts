import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type F06Manifest,
  resolveCueForTime,
  resolveSwitchCueTime,
  validateF06Manifest,
} from "./manifest.mts";

const VALID_SHA = "a".repeat(64);
const VALID_SHA_2 = "b".repeat(64);

function makeDraftManifest(): F06Manifest {
  return {
    schema_version: 1,
    content_id: "poc-anbiya-21-33",
    content_version: "0.1.0-draft",
    status: "draft",
    corpus_release: "PENDING-APPROVED-RELEASE",
    verse_ranges: [{ surah: 21, start_ayah: 33, end_ayah: 33 }],
    style: "scientific-cosmic-illustrative",
    sound_policy: "recitation-only-no-music-pending-d06",
    assets: [
      {
        id: "still-01-earth",
        kind: "still",
        mime: "PENDING",
        bytes: 0,
        sha256: "PENDING",
        license: "PENDING-D07",
        provenance: "PENDING-D07",
        label: "Ilustrasi — tidak berskala",
        embedded_text: false,
      },
      {
        id: "motion-01-earth",
        kind: "motion-with-still-fallback",
        still_fallback_id: "still-01-earth",
        mime: "PENDING",
        bytes: 0,
        sha256: "PENDING",
        license: "PENDING-D07",
        provenance: "PENDING-D07",
        label: "Ilustrasi — tidak berskala",
        embedded_text: false,
      },
    ],
    recordings: [
      {
        recording_id: "PENDING-D03-QARI-A",
        recording_version: "PENDING",
        duration_ms: 0,
        cues: [
          {
            verse: "21:33",
            start_ms: 0,
            end_ms: 0,
            asset_id: "motion-01-earth",
          },
        ],
      },
    ],
    subtitles: [
      {
        locale: "id",
        reference_id: "PENDING-D02-APPROVED-TRANSLATION",
        source_version: "PENDING",
        mode: "separate-overlay-never-baked-into-frames",
      },
    ],
    review: {
      status: "draft",
      reviewer_id: null,
      reviewed_at: null,
      decision: null,
    },
  };
}

function makePublishedManifest(): F06Manifest {
  return {
    schema_version: 1,
    content_id: "poc-anbiya-21-33",
    content_version: "1.0.0",
    status: "published",
    corpus_release: "synthetic-test-release-v1",
    verse_ranges: [{ surah: 21, start_ayah: 33, end_ayah: 33 }],
    style: "scientific-cosmic-illustrative",
    sound_policy: "recitation-only-no-music",
    assets: [
      {
        id: "still-01-earth",
        kind: "still",
        mime: "image/webp",
        bytes: 120_000,
        sha256: VALID_SHA,
        license: "fixture-only",
        provenance: "synthetic-unit-test",
        label: "Ilustrasi — tidak berskala",
        embedded_text: false,
      },
      {
        id: "motion-01-earth",
        kind: "motion-with-still-fallback",
        still_fallback_id: "still-01-earth",
        mime: "video/mp4",
        bytes: 950_000,
        sha256: VALID_SHA_2,
        license: "fixture-only",
        provenance: "synthetic-unit-test",
        label: "Ilustrasi — tidak berskala",
        embedded_text: false,
      },
    ],
    recordings: [
      {
        recording_id: "fixture-qari-a",
        recording_version: "v1",
        duration_ms: 12_000,
        cues: [{ verse: "21:33", start_ms: 0, end_ms: 12_000, asset_id: "motion-01-earth" }],
      },
      {
        recording_id: "fixture-qari-b",
        recording_version: "v1",
        duration_ms: 16_500,
        cues: [{ verse: "21:33", start_ms: 500, end_ms: 16_500, asset_id: "motion-01-earth" }],
      },
    ],
    subtitles: [
      {
        locale: "id",
        reference_id: "fixture-translation-id",
        source_version: "v1",
        mode: "separate-overlay-never-baked-into-frames",
      },
    ],
    review: {
      status: "published",
      author_id: "author-1",
      reviewer_id: "reviewer-1",
      reviewed_at: "2026-12-31T10:00:00Z",
      decision: "approved",
    },
  };
}

test("accepts valid draft skeleton and valid published manifest fixture", () => {
  assert.equal(validateF06Manifest(makeDraftManifest()).ok, true);
  assert.equal(validateF06Manifest(makePublishedManifest()).ok, true);
});

test("rejects float, negative, overlapping, out-of-bounds and missing-coverage cues", () => {
  const floatCue = makePublishedManifest();
  floatCue.recordings[0].cues[0].start_ms = 10.5;
  const floatRes = validateF06Manifest(floatCue);
  assert.equal(floatRes.ok, false);
  assert.ok(floatRes.errors.some((e) => e.includes("integer milliseconds")));

  const badTiming = makePublishedManifest();
  badTiming.recordings[0].cues = [
    { verse: "21:33", start_ms: 0, end_ms: 8000, asset_id: "motion-01-earth" },
    { verse: "21:33", start_ms: 7000, end_ms: 15000, asset_id: "still-01-earth" },
  ];
  const badRes = validateF06Manifest(badTiming);
  assert.equal(badRes.ok, false);
  assert.ok(badRes.errors.some((e) => e.includes("overlaps")));
  assert.ok(badRes.errors.some((e) => e.includes("exceeds duration_ms")));

  const missingVerse = makePublishedManifest();
  missingVerse.verse_ranges = [{ surah: 21, start_ayah: 33, end_ayah: 34 }];
  const missRes = validateF06Manifest(missingVerse);
  assert.equal(missRes.ok, false);
  assert.ok(missRes.errors.some((e) => e.includes('missing cue coverage for verse "21:34"')));
});

test("enforces embedded_text=false, valid still fallback and separate subtitle overlay", () => {
  const bad = makePublishedManifest() as unknown as Record<string, unknown>;
  const assets = bad.assets as Array<Record<string, unknown>>;
  assets[1].embedded_text = true;
  assets[1].still_fallback_id = "missing-still";
  const subtitles = bad.subtitles as Array<Record<string, unknown>>;
  subtitles[0].mode = "burned-in";

  const result = validateF06Manifest(bad);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("embedded_text must strictly be false")));
  assert.ok(result.errors.some((e) => e.includes("still_fallback_id")));
  assert.ok(result.errors.some((e) => e.includes("separate-overlay-never-baked-into-frames")));
});

test("enforces reviewer independence, BR08 unique timings and withdrawn rationale", () => {
  const selfApproved = makePublishedManifest();
  selfApproved.review.reviewer_id = "author-1";
  const selfRes = validateF06Manifest(selfApproved);
  assert.equal(selfRes.ok, false);
  assert.ok(selfRes.errors.some((e) => e.includes("separate from review.author_id")));

  const reusedTiming = makePublishedManifest();
  reusedTiming.recordings[1].duration_ms = 12_000;
  reusedTiming.recordings[1].cues = [
    { verse: "21:33", start_ms: 0, end_ms: 12_000, asset_id: "motion-01-earth" },
  ];
  const br08Res = validateF06Manifest(reusedTiming);
  assert.equal(br08Res.ok, false);
  assert.ok(br08Res.errors.some((e) => e.includes("BR08 violation")));

  const draftWithPending = makeDraftManifest();
  draftWithPending.status = "published";
  const pubRes = validateF06Manifest(draftWithPending);
  assert.equal(pubRes.ok, false);
  assert.ok(pubRes.errors.some((e) => e.includes("PENDING")));
  assert.ok(pubRes.errors.some((e) => e.includes("reviewer_id is required")));

  const withdrawn = makePublishedManifest();
  withdrawn.status = "withdrawn";
  withdrawn.review.status = "withdrawn";
  withdrawn.review.decision = "withdrawn";
  const wdRes = validateF06Manifest(withdrawn);
  assert.equal(wdRes.ok, false);
  assert.ok(wdRes.errors.some((e) => e.includes("rationale is required")));
});

test("resolves reduced-motion still fallback and BR08 verse-preserving qari switch", () => {
  const manifest = makePublishedManifest();
  const motion = resolveCueForTime(manifest, "fixture-qari-a", 1500, { reducedMotion: false });
  assert.equal(motion?.asset.id, "motion-01-earth");

  const still = resolveCueForTime(manifest, "fixture-qari-a", 1500, { reducedMotion: true });
  assert.equal(still?.asset.id, "still-01-earth");
  assert.equal(still?.asset.kind, "still");

  assert.equal(resolveCueForTime(manifest, "fixture-qari-a", 12_000), null);
  assert.equal(resolveSwitchCueTime(manifest.recordings[1], "21:33"), 500);
  assert.equal(resolveSwitchCueTime(manifest.recordings[1], "21:34"), null);
});
