import {
  type AudioTrackManifest,
  type LocalAudioManifest,
  cueForTime,
  formatDurationMs,
  resolveTrackSwitchTime,
  timeForAyah,
  validateAudioTrack,
} from "./audio.mts";
import type { Entry, NavigationIndex } from "./navigation.mts";

type AudioPanelCallbacks = {
  getActiveEntry: () => Entry;
  onActiveAyahChange: (entry: Entry) => void;
};

export async function setupAudioPanel(
  nav: NavigationIndex,
  callbacks: AudioPanelCallbacks,
): Promise<{ syncWithEntry: (entry: Entry) => void }> {
  const bar = document.getElementById("audio-bar");
  const noticeEl = document.getElementById("audio-notice");
  const controlsWrap = document.getElementById("audio-controls");
  const unavailableEl = document.getElementById("audio-unavailable");
  const qariSelect = document.querySelector<HTMLSelectElement>("#audio-qari");
  const playBtn = document.querySelector<HTMLButtonElement>("#audio-play");
  const seekInput = document.querySelector<HTMLInputElement>("#audio-seek");
  const timeEl = document.getElementById("audio-time");
  const statusEl = document.getElementById("audio-status");
  if (!bar || !noticeEl || !controlsWrap || !unavailableEl || !qariSelect ||
      !playBtn || !seekInput || !timeEl || !statusEl) {
    return { syncWithEntry: () => undefined };
  }

  let tracks: AudioTrackManifest[] = [];
  let loadFailed = false;
  try {
    const response = await fetch("/audio-manifest.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const manifest = (await response.json()) as LocalAudioManifest;
    noticeEl.textContent = manifest.notice;
    for (const track of manifest.tracks) {
      const surahInfo = nav.surasByNumber.get(track.surah);
      if (surahInfo) {
        validateAudioTrack(track, surahInfo.ayas);
        tracks.push(track);
      }
    }
  } catch {
    loadFailed = true;
    tracks = [];
  }

  bar.hidden = false;
  if (loadFailed || tracks.length === 0) {
    controlsWrap.hidden = true;
    unavailableEl.hidden = false;
    unavailableEl.textContent = "Manifest audio fixture lokal tidak tersedia. Bacaan tetap dapat digunakan.";
    return { syncWithEntry: () => undefined };
  }

  const audio = new Audio();
  audio.preload = "metadata";

  let activeTrack: AudioTrackManifest = tracks[0];
  let currentAyah = 1;
  let audioError = false;
  let pendingSeekMs: number | null = null;
  let resumeAfterLoad = false;

  for (const track of tracks) {
    qariSelect.add(new Option(`${track.label} (${formatDurationMs(track.durationMs)})`, track.id));
  }

  const setStatus = (message: string, isError = false) => {
    statusEl.textContent = message;
    statusEl.dataset.state = isError ? "error" : "";
  };

  const updateTimeReadout = (ms: number) => {
    timeEl.textContent = `${formatDurationMs(ms)} / ${formatDurationMs(activeTrack.durationMs)}`;
    seekInput.max = String(activeTrack.durationMs);
    seekInput.value = String(Math.min(activeTrack.durationMs, Math.max(0, Math.round(ms))));
  };

  const updatePlayButton = () => {
    const playing = !audio.paused && !audio.ended;
    playBtn.textContent = playing ? "Jeda" : "Putar";
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
  };

  const loadTrack = (track: AudioTrackManifest, seekMs: number, autoPlay: boolean) => {
    activeTrack = track;
    audioError = false;
    pendingSeekMs = seekMs;
    resumeAfterLoad = autoPlay;
    qariSelect.value = track.id;
    audio.src = track.audioUrl;
    audio.load();
    updateTimeReadout(seekMs);
    setStatus(`${track.description} · Ayat ${currentAyah}`);
    updatePlayButton();
  };

  const syncWithEntry = (entry: Entry) => {
    const trackForSurah = tracks.find((track) => track.surah === entry.surah);
    if (!trackForSurah) {
      if (!audio.paused) audio.pause();
      controlsWrap.hidden = true;
      unavailableEl.hidden = false;
      unavailableEl.textContent =
        "Audio uji sintetis hanya tersedia untuk Surah 1 (Al-Fatihah). Audio qari asli menunggu D03.";
      updatePlayButton();
      return;
    }

    controlsWrap.hidden = false;
    unavailableEl.hidden = true;
    if (activeTrack.surah !== entry.surah) {
      loadTrack(trackForSurah, timeForAyah(trackForSurah.cues, entry.ayah) ?? 0, false);
    }
    if (entry.ayah !== currentAyah) {
      currentAyah = entry.ayah;
      const targetMs = timeForAyah(activeTrack.cues, currentAyah);
      if (targetMs !== null && audio.paused) {
        if (audio.readyState >= 1) {
          audio.currentTime = targetMs / 1000;
        } else {
          pendingSeekMs = targetMs;
        }
        updateTimeReadout(targetMs);
        setStatus(`${activeTrack.description} · Ayat ${currentAyah}`);
      }
    }
  };

  audio.addEventListener("loadedmetadata", () => {
    if (pendingSeekMs !== null) {
      audio.currentTime = pendingSeekMs / 1000;
      updateTimeReadout(pendingSeekMs);
      pendingSeekMs = null;
    }
    if (resumeAfterLoad) {
      resumeAfterLoad = false;
      audio.play().catch(() => {
        setStatus("Browser memblokir pemutaran otomatis. Tekan Putar untuk memulai.", true);
        updatePlayButton();
      });
    }
  });

  audio.addEventListener("timeupdate", () => {
    const ms = audio.currentTime * 1000;
    updateTimeReadout(ms);
    const cue = cueForTime(activeTrack.cues, ms);
    if (cue && cue.ayah !== currentAyah) {
      currentAyah = cue.ayah;
      const entry = nav.byId.get(`${nav.edition}:${activeTrack.surah}:${cue.ayah}`);
      if (entry) callbacks.onActiveAyahChange(entry);
      setStatus(`${activeTrack.description} · Ayat ${currentAyah}`);
    }
  });

  audio.addEventListener("play", updatePlayButton);
  audio.addEventListener("pause", updatePlayButton);
  audio.addEventListener("ended", () => {
    updatePlayButton();
    setStatus(`Selesai (${activeTrack.label}).`);
  });
  audio.addEventListener("error", () => {
    audioError = true;
    resumeAfterLoad = false;
    updatePlayButton();
    setStatus("Audio fixture gagal dimuat. Periksa server lokal atau coba ganti track.", true);
  });

  playBtn.onclick = () => {
    if (audioError) {
      loadTrack(activeTrack, timeForAyah(activeTrack.cues, currentAyah) ?? 0, true);
      return;
    }
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.play().catch(() => {
      setStatus("Pemutaran gagal dimulai. Tekan Putar lagi.", true);
    });
  };

  qariSelect.onchange = () => {
    const target = tracks.find((track) => track.id === qariSelect.value);
    if (!target || target.id === activeTrack.id) return;
    const wasPlaying = !audio.paused && !audio.ended;
    const preservedAyah = callbacks.getActiveEntry().surah === target.surah
      ? callbacks.getActiveEntry().ayah
      : currentAyah;
    currentAyah = preservedAyah;
    const targetMs = resolveTrackSwitchTime(target, preservedAyah);
    audio.pause();
    loadTrack(target, targetMs, wasPlaying);
    setStatus(`Beralih ke ${target.label} pada ayat ${preservedAyah} (${formatDurationMs(targetMs)}).`);
  };

  seekInput.oninput = () => {
    const ms = Number(seekInput.value);
    if (!Number.isFinite(ms)) return;
    if (audio.readyState >= 1) {
      audio.currentTime = ms / 1000;
    } else {
      pendingSeekMs = ms;
    }
    updateTimeReadout(ms);
    const cue = cueForTime(activeTrack.cues, ms);
    if (cue && cue.ayah !== currentAyah) {
      currentAyah = cue.ayah;
      const entry = nav.byId.get(`${nav.edition}:${activeTrack.surah}:${cue.ayah}`);
      if (entry) callbacks.onActiveAyahChange(entry);
      setStatus(`${activeTrack.description} · Ayat ${currentAyah}`);
    }
  };

  const initialEntry = callbacks.getActiveEntry();
  currentAyah = initialEntry.surah === activeTrack.surah ? initialEntry.ayah : 1;
  loadTrack(activeTrack, timeForAyah(activeTrack.cues, currentAyah) ?? 0, false);
  syncWithEntry(initialEntry);
  return { syncWithEntry };
}
