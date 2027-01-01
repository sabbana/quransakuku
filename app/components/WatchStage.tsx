"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  computeEpisodeProgress,
  computeEpisodeSceneIndex,
  findDraftEpisodeForVerse,
  findPublishedEpisodeForVerse,
  formatEpisodeRange,
  getEpisodeVersePosition,
  resolveDisplayAsset,
} from "../lib/visual-episodes";
import { Button } from "./Button";
import { ContentAvailability } from "./ContentAvailability";
import { ScenePreviewStage } from "./ScenePreviewStage";

export type WatchStageProps = {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  translationText: string;
  qariName: string;
  isPlaying: boolean;
  canPlayAudio: boolean;
  playbackProgress?: number;
  onTogglePlay: () => void;
  onReturnToRead: () => void;
};

export function WatchStage({
  surahNumber,
  surahName,
  ayahNumber,
  arabicText,
  translationText,
  qariName,
  isPlaying,
  canPlayAudio,
  playbackProgress = 0,
  onTogglePlay,
  onReturnToRead,
}: WatchStageProps) {
  const [visualsVisible, setVisualsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualSceneIndex, setManualSceneIndex] = useState(0);
  const [followEpisode, setFollowEpisode] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const published = useMemo(
    () => findPublishedEpisodeForVerse(surahNumber, ayahNumber),
    [surahNumber, ayahNumber],
  );
  const draft = useMemo(
    () => (published ? null : findDraftEpisodeForVerse(surahNumber, ayahNumber)),
    [published, surahNumber, ayahNumber],
  );
  const activeEpisode = published ?? draft;
  const activeEpisodeId = activeEpisode?.id ?? null;

  // Reset stage preferences only when switching to a DIFFERENT episode,
  // keeping visuals seamless while moving between ayahs inside the same episode.
  const prevEpisodeIdRef = useRef<string | null>(activeEpisodeId);
  useEffect(() => {
    if (prevEpisodeIdRef.current !== activeEpisodeId) {
      prevEpisodeIdRef.current = activeEpisodeId;
      setFollowEpisode(true);
      setVisualsVisible(true);
      setManualSceneIndex(0);
    }
  }, [activeEpisodeId]);

  const activeAsset = useMemo(
    () => (published?.manifest ? resolveDisplayAsset(published.manifest, reducedMotion) : null),
    [published, reducedMotion],
  );

  const effectivePlaybackProgress = isPlaying ? playbackProgress : 0;
  const episodeProgress = activeEpisode
    ? computeEpisodeProgress(activeEpisode, ayahNumber, effectivePlaybackProgress)
    : 0;
  const episodeRangeLabel = activeEpisode
    ? `${activeEpisode.surahName} ${formatEpisodeRange(activeEpisode)}`
    : null;
  const versePosition = activeEpisode ? getEpisodeVersePosition(activeEpisode, ayahNumber) : null;

  const autoSceneIndex = draft
    ? computeEpisodeSceneIndex(draft, ayahNumber, effectivePlaybackProgress)
    : 0;
  const sceneIndex = followEpisode ? autoSceneIndex : manualSceneIndex;

  const handleSelectScene = (index: number) => {
    setFollowEpisode(false);
    setManualSceneIndex(index);
  };

  const hasDraftPreview = Boolean(draft?.scenes.some((scene) => Boolean(scene.previewImageUrl)));

  return (
    <div className="qs-watch-stage">
      {published && activeAsset && visualsVisible ? (
        <figure className="qs-media-figure">
          <div className="qs-media-aspect">
            {activeAsset.kind === "still" ? (
              // biome-ignore lint/performance/noImgElement: Static export serves external/manifest-driven R2 still assets without Next image optimizer.
              <img
                src={activeAsset.url}
                alt={`${published.title} (${activeAsset.label})`}
                className="qs-media-el"
              />
            ) : (
              <video src={activeAsset.url} className="qs-media-el" muted playsInline controls />
            )}
          </div>
          <figcaption className="qs-media-caption">
            <span>
              {episodeRangeLabel} · {versePosition?.label} · {activeAsset.label}
            </span>
            <Button variant="tertiary" onClick={() => setVisualsVisible(false)}>
              Sembunyikan visual
            </Button>
          </figcaption>
        </figure>
      ) : draft && hasDraftPreview && visualsVisible ? (
        <ScenePreviewStage
          key={draft.id}
          scenes={draft.scenes}
          activeIndex={sceneIndex}
          onSelectScene={handleSelectScene}
          onHide={() => setVisualsVisible(false)}
          illustrationLabel={draft.illustrationLabel}
          reducedMotion={reducedMotion}
          isPlaying={isPlaying}
          canPlayAudio={canPlayAudio}
          surahNumber={surahNumber}
          surahName={surahName}
          ayahNumber={ayahNumber}
          arabicText={arabicText}
          translationText={translationText}
          qariName={qariName}
          episodeRangeLabel={episodeRangeLabel ?? undefined}
          episodeTitle={draft.title}
          episodeVerseLabel={versePosition?.label}
          episodeProgress={episodeProgress}
          followEpisode={followEpisode}
          onResumeFollow={() => setFollowEpisode(true)}
          hasSvgDiagram={draft.id === "poc-anbiya-21-33"}
          onTogglePlay={() => {
            if (!isPlaying) setFollowEpisode(true);
            onTogglePlay();
          }}
        />
      ) : (
        <div className="qs-watch-frame">
          <ContentAvailability
            title={
              !visualsVisible && activeEpisode
                ? "Visual disembunyikan"
                : `Visual ilustrasi ${surahNumber}:${ayahNumber} belum dipublikasikan`
            }
            description={
              !visualsVisible && activeEpisode
                ? "Anda dapat tetap menyimak tilawah dan membaca teks ayat terpisah di bawah ini."
                : "Panggung 16:9 ini hanya menampilkan aset visual terverifikasi berbasis konteks cerita/tema utuh (tanpa video tiruan, tanpa teks tertanam, tanpa autoplay). Sementara itu Anda tetap bisa menyimak tilawah per ayat."
            }
            action={
              <div className="qs-button-row">
                {!visualsVisible && activeEpisode ? (
                  <Button variant="primary" onClick={() => setVisualsVisible(true)}>
                    Tampilkan visual
                  </Button>
                ) : null}
                <Button variant="primary" onClick={onTogglePlay} disabled={!canPlayAudio}>
                  {isPlaying ? "Jeda tilawah" : `Putar tilawah ${surahNumber}:${ayahNumber}`}
                </Button>
                <Button variant="secondary" onClick={onReturnToRead}>
                  Kembali ke Baca
                </Button>
              </div>
            }
          />
        </div>
      )}

      <section className="qs-subtitle-panel" aria-label="Teks ayat dan terjemahan">
        <p className="qs-verse-ref">
          {surahName} {surahNumber}:{ayahNumber}
          {activeEpisode && versePosition && versePosition.totalVerses > 1
            ? ` · Episode ${formatEpisodeRange(activeEpisode)}`
            : ""}{" "}
          · Qari: {qariName}
        </p>
        <p className="qs-arabic" lang="ar" dir="rtl">
          {arabicText}
        </p>
        {translationText ? <p className="qs-translation">{translationText}</p> : null}
      </section>

      {draft ? (
        <section className="qs-reference-card" aria-label="Draf kerangka storyboard">
          <p className="qs-reference-label">
            Draf episode {episodeRangeLabel} · {versePosition?.label} ({draft.illustrationLabel})
          </p>
          <p className="qs-meta-note">{draft.summary}</p>
          <ol className="qs-storyboard-list">
            {draft.scenes.map((scene, index) => (
              <li key={scene.order} className="qs-storyboard-item">
                <strong>
                  Adegan {scene.order}: {scene.title}
                  {index === sceneIndex && visualsVisible ? " (aktif)" : ""}
                </strong>
                <span>{scene.focus}</span>
                <span className="qs-meta-note">Batas akurasi: {scene.guard}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
