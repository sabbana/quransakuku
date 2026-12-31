export type AyahCue = {
  ayah: number;
  startMs: number;
  endMs: number;
};

export type AudioTrackManifest = {
  id: string;
  label: string;
  description: string;
  isSyntheticFixture: boolean;
  surah: number;
  audioUrl: string;
  mimeType: string;
  durationMs: number;
  cues: AyahCue[];
};

export type LocalAudioManifest = {
  schemaVersion: 1;
  notice: string;
  isSyntheticFixture: boolean;
  tracks: AudioTrackManifest[];
};

export function validateAudioTrack(track: AudioTrackManifest, expectedVerseCount: number): void {
  if (!track.id || !track.label || !track.audioUrl) {
    throw new Error("Track audio tidak memiliki identitas atau URL yang valid.");
  }
  if (!Number.isFinite(track.durationMs) || track.durationMs <= 0) {
    throw new Error(`Durasi track ${track.id} tidak valid.`);
  }
  if (!Array.isArray(track.cues) || track.cues.length !== expectedVerseCount) {
    throw new Error(`Jumlah cue track ${track.id} (${track.cues?.length ?? 0}) tidak cocok dengan ${expectedVerseCount} ayat.`);
  }
  let previousEnd = 0;
  for (let i = 0; i < track.cues.length; i++) {
    const cue = track.cues[i];
    if (cue.ayah !== i + 1) {
      throw new Error(`Urutan cue tidak valid pada ${track.id}: diharapkan ayat ${i + 1}, didapat ${cue.ayah}.`);
    }
    if (!Number.isFinite(cue.startMs) || !Number.isFinite(cue.endMs) || cue.startMs < 0 || cue.endMs <= cue.startMs) {
      throw new Error(`Rentang waktu cue ayat ${cue.ayah} pada ${track.id} tidak valid.`);
    }
    if (cue.startMs < previousEnd) {
      throw new Error(`Cue ayat ${cue.ayah} tumpang tindih dengan ayat sebelumnya pada ${track.id}.`);
    }
    if (cue.endMs > track.durationMs) {
      throw new Error(`Cue ayat ${cue.ayah} melebihi durasi track ${track.id}.`);
    }
    previousEnd = cue.endMs;
  }
}

export function cueForTime(cues: readonly AyahCue[], timeMs: number): AyahCue | null {
  if (cues.length === 0 || !Number.isFinite(timeMs) || timeMs < 0) return null;
  for (const cue of cues) {
    if (timeMs >= cue.startMs && timeMs < cue.endMs) return cue;
    if (timeMs < cue.startMs) return cue;
  }
  return cues[cues.length - 1];
}

export function timeForAyah(cues: readonly AyahCue[], ayah: number): number | null {
  const cue = cues.find((item) => item.ayah === ayah);
  return cue ? cue.startMs : null;
}

export function resolveTrackSwitchTime(
  targetTrack: AudioTrackManifest,
  activeAyah: number,
): number {
  return timeForAyah(targetTrack.cues, activeAyah) ?? targetTrack.cues[0]?.startMs ?? 0;
}

export function formatDurationMs(ms: number): string {
  const safeSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
