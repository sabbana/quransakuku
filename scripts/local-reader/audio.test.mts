import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSyntheticAudioFixtures } from "./audio-fixtures.mts";
import {
  type AudioTrackManifest,
  cueForTime,
  formatDurationMs,
  resolveTrackSwitchTime,
  timeForAyah,
  validateAudioTrack,
} from "./audio.mts";

test("synthetic audio fixtures generate valid WAVs with aligned monotonic cues", () => {
  const { manifest, files } = buildSyntheticAudioFixtures();
  assert.equal(manifest.isSyntheticFixture, true);
  assert.equal(manifest.tracks.length, 2);

  const [trackA, trackB] = manifest.tracks;
  assert.notEqual(trackA.durationMs, trackB.durationMs);

  for (const track of manifest.tracks) {
    assert.equal(track.isSyntheticFixture, true);
    assert.equal(track.surah, 1);
    validateAudioTrack(track, 7);

    const wav = files.get(track.audioUrl);
    assert.ok(wav);
    assert.equal(new TextDecoder().decode(wav.slice(0, 4)), "RIFF");
    assert.equal(new TextDecoder().decode(wav.slice(8, 12)), "WAVE");
    assert.ok(wav.byteLength > 44);
  }
});

test("switching between tracks of different durations preserves active ayah, not raw time", () => {
  const { manifest } = buildSyntheticAudioFixtures();
  const [trackA, trackB] = manifest.tracks;

  const ayah5OnA = timeForAyah(trackA.cues, 5);
  const ayah5OnB = timeForAyah(trackB.cues, 5);
  assert.ok(ayah5OnA !== null && ayah5OnB !== null);
  assert.notEqual(ayah5OnA, ayah5OnB);

  const switchedMs = resolveTrackSwitchTime(trackB, 5);
  assert.equal(switchedMs, ayah5OnB);
  assert.equal(cueForTime(trackB.cues, switchedMs)?.ayah, 5);
});

test("cue lookup and duration formatting handle boundaries cleanly", () => {
  const { manifest } = buildSyntheticAudioFixtures();
  const [track] = manifest.tracks;
  assert.equal(cueForTime(track.cues, 0)?.ayah, 1);
  assert.equal(cueForTime(track.cues, track.durationMs + 500)?.ayah, 7);
  assert.equal(cueForTime([], 0), null);
  assert.equal(formatDurationMs(0), "0:00");
  assert.equal(formatDurationMs(65_900), "1:05");
});

test("validateAudioTrack rejects missing, overlapping, out-of-order and out-of-bounds cues", () => {
  const base: AudioTrackManifest = {
    id: "t",
    label: "Test",
    description: "Test",
    isSyntheticFixture: true,
    surah: 1,
    audioUrl: "/audio/t.wav",
    mimeType: "audio/wav",
    durationMs: 2000,
    cues: [
      { ayah: 1, startMs: 0, endMs: 1000 },
      { ayah: 2, startMs: 1000, endMs: 2000 },
    ],
  };
  validateAudioTrack(base, 2);
  assert.throws(() => validateAudioTrack(base, 3), /Jumlah cue/);
  assert.throws(
    () => validateAudioTrack({ ...base, cues: [{ ayah: 1, startMs: 0, endMs: 1200 }, { ayah: 2, startMs: 1000, endMs: 2000 }] }, 2),
    /tumpang tindih/,
  );
  assert.throws(
    () => validateAudioTrack({ ...base, cues: [{ ayah: 2, startMs: 0, endMs: 1000 }, { ayah: 1, startMs: 1000, endMs: 2000 }] }, 2),
    /Urutan cue/,
  );
  assert.throws(
    () => validateAudioTrack({ ...base, cues: [{ ayah: 1, startMs: 0, endMs: 1000 }, { ayah: 2, startMs: 1000, endMs: 2500 }] }, 2),
    /melebihi durasi/,
  );
});
