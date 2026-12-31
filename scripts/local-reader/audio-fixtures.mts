import {
  type AudioTrackManifest,
  type AyahCue,
  type LocalAudioManifest,
  validateAudioTrack,
} from "./audio.mts";

type FixtureSpec = {
  id: string;
  label: string;
  description: string;
  surah: number;
  baseFrequencyHz: number;
  ayahDurationsMs: readonly number[];
  gapMs: number;
};

const sampleRate = 8000;

const fixtureSpecs: readonly FixtureSpec[] = [
  {
    id: "fixture-qari-a",
    label: "Fixture A — Tempo sedang",
    description: "Sinyal uji sintetis 262 Hz (bukan tilawah asli)",
    surah: 1,
    baseFrequencyHz: 261.63,
    ayahDurationsMs: [1400, 1800, 1200, 1100, 1600, 1300, 2200],
    gapMs: 180,
  },
  {
    id: "fixture-qari-b",
    label: "Fixture B — Tempo lambat",
    description: "Sinyal uji sintetis 330 Hz (bukan tilawah asli)",
    surah: 1,
    baseFrequencyHz: 329.63,
    ayahDurationsMs: [2200, 2900, 1900, 1700, 2500, 2100, 3400],
    gapMs: 240,
  },
];

function synthesizeTrack(spec: FixtureSpec): { manifest: AudioTrackManifest; wavBytes: Uint8Array } {
  const cues: AyahCue[] = [];
  const gapSamples = Math.round((spec.gapMs / 1000) * sampleRate);
  let cursorSamples = 0;

  const segments: { startSample: number; lengthSamples: number; frequencyHz: number }[] = [];
  for (let i = 0; i < spec.ayahDurationsMs.length; i++) {
    const lengthSamples = Math.round((spec.ayahDurationsMs[i] / 1000) * sampleRate);
    const startMs = Math.round((cursorSamples / sampleRate) * 1000);
    const endMs = Math.round(((cursorSamples + lengthSamples) / sampleRate) * 1000);
    cues.push({ ayah: i + 1, startMs, endMs });
    // Slight pitch step per ayah so verse transitions are unmistakably audible during testing.
    const frequencyHz = spec.baseFrequencyHz * (1 + i * 0.04);
    segments.push({ startSample: cursorSamples, lengthSamples, frequencyHz });
    cursorSamples += lengthSamples + (i < spec.ayahDurationsMs.length - 1 ? gapSamples : 0);
  }

  const totalSamples = cursorSamples;
  const dataByteLength = totalSamples * 2;
  const wav = new Uint8Array(44 + dataByteLength);
  const view = new DataView(wav.buffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) wav[offset + i] = text.charCodeAt(i);
  };

  // Standard 16-bit mono PCM WAV header.
  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, "data");
  view.setUint32(40, dataByteLength, true);

  const fadeSamples = Math.round(0.04 * sampleRate);
  const peakAmplitude = 0.22 * 32767;
  for (const segment of segments) {
    for (let n = 0; n < segment.lengthSamples; n++) {
      let envelope = 1;
      if (n < fadeSamples) envelope = n / fadeSamples;
      else if (n >= segment.lengthSamples - fadeSamples) {
        envelope = (segment.lengthSamples - 1 - n) / fadeSamples;
      }
      const sample = Math.sin((2 * Math.PI * segment.frequencyHz * n) / sampleRate) * peakAmplitude * envelope;
      view.setInt16(44 + (segment.startSample + n) * 2, Math.round(sample), true);
    }
  }

  const durationMs = Math.round((totalSamples / sampleRate) * 1000);
  const manifest: AudioTrackManifest = {
    id: spec.id,
    label: spec.label,
    description: spec.description,
    isSyntheticFixture: true,
    surah: spec.surah,
    audioUrl: `/audio/${spec.id}.wav`,
    mimeType: "audio/wav",
    durationMs,
    cues,
  };
  validateAudioTrack(manifest, spec.ayahDurationsMs.length);
  return { manifest, wavBytes: wav };
}

export function buildSyntheticAudioFixtures(): {
  manifest: LocalAudioManifest;
  files: Map<string, Uint8Array>;
} {
  const tracks: AudioTrackManifest[] = [];
  const files = new Map<string, Uint8Array>();

  for (const spec of fixtureSpecs) {
    const built = synthesizeTrack(spec);
    tracks.push(built.manifest);
    files.set(built.manifest.audioUrl, built.wavBytes);
  }

  return {
    manifest: {
      schemaVersion: 1,
      notice: "Audio uji sintetis lokal (ADR 006) — bukan rekaman tilawah qari asli.",
      isSyntheticFixture: true,
      tracks,
    },
    files,
  };
}
