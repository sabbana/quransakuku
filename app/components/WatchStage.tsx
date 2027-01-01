"use client";

import { useEffect, useMemo, useState } from "react";
import {
  findDraftEpisodeForVerse,
  findPublishedEpisodeForVerse,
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
  const [sceneIndex, setSceneIndex] = useState(0);
  const [followAudio, setFollowAudio] = useState(true);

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
  const activeAsset = useMemo(
    () => (published?.manifest ? resolveDisplayAsset(published.manifest, reducedMotion) : null),
    [published, reducedMotion],
  );

  // Advance conceptual preview scenes smoothly while user's audio plays
  useEffect(() => {
    if (!draft || !isPlaying || !followAudio || draft.scenes.length === 0) return;
    const clamped = Math.min(0.999, Math.max(0, playbackProgress));
    setSceneIndex(Math.floor(clamped * draft.scenes.length));
  }, [draft, isPlaying, followAudio, playbackProgress]);

  const handleSelectScene = (index: number) => {
    setFollowAudio(false);
    setSceneIndex(index);
  };

  const hasDraftPreview = Boolean(
    draft?.scenes.some((scene) => Boolean(scene.previewImageUrl)),
  );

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
              <video
                src={activeAsset.url}
                className="qs-media-el"
                muted
                playsInline
                controls
              />
            )}
          </div>
          <figcaption className="qs-media-caption">
            <span>{activeAsset.label}</span>
            <Button variant="tertiary" onClick={() => setVisualsVisible(false)}>
              Sembunyikan visual
            </Button>
          </figcaption>
        </figure>
      ) : draft && hasDraftPreview && visualsVisible ? (
        <ScenePreviewStage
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
          hasSvgDiagram={draft.id === "poc-anbiya-21-33"}
          onTogglePlay={() => {
            if (!isPlaying) setFollowAudio(true);
            onTogglePlay();
          }}
        />
      ) : (
        <div className="qs-watch-frame">
          <ContentAvailability
            title={
              !visualsVisible && (published || draft)
                ? "Visual disembunyikan"
                : `Visual ilustrasi ${surahNumber}:${ayahNumber} belum dipublikasikan`
            }
            description={
              !visualsVisible && (published || draft)
                ? "Anda dapat tetap menyimak tilawah dan membaca teks ayat terpisah di bawah ini."
                : "Panggung 16:9 ini hanya menampilkan aset visual terverifikasi milik Qur’an Saku (tanpa video tiruan, tanpa teks tertanam, tanpa autoplay). Sementara itu Anda tetap bisa menyimak tilawah per ayat."
            }
            action={
              <div className="qs-button-row">
                {!visualsVisible && (published || draft) ? (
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
          {surahName} {surahNumber}:{ayahNumber} · Qari: {qariName}
        </p>
        <p className="qs-arabic" lang="ar" dir="rtl">
          {arabicText}
        </p>
        {translationText ? <p className="qs-translation">{translationText}</p> : null}
      </section>

      {draft ? (
        <section className="qs-reference-card" aria-label="Draf kerangka storyboard">
          <p className="qs-reference-label">
            Draf konsep storyboard · belum dipublikasikan ({draft.illustrationLabel})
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
