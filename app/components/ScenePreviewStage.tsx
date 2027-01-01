"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { VisualStoryboardScene } from "../lib/visual-episodes";
import { Button } from "./Button";

export type ScenePreviewStageProps = {
  scenes: readonly VisualStoryboardScene[];
  activeIndex: number;
  onSelectScene: (index: number) => void;
  onHide: () => void;
  illustrationLabel: string;
  reducedMotion: boolean;
  isPlaying: boolean;
  canPlayAudio: boolean;
  onTogglePlay: () => void;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  translationText: string;
  qariName: string;
  episodeRangeLabel?: string;
  episodeTitle?: string;
  episodeVerseLabel?: string;
  episodeProgress?: number;
  followEpisode?: boolean;
  onResumeFollow?: () => void;
  hasSvgDiagram?: boolean;
};

const STARS = [
  [82, 74, 1.8],
  [148, 128, 1.2],
  [212, 58, 1.5],
  [294, 102, 1.1],
  [354, 52, 1.4],
  [486, 68, 1.7],
  [542, 118, 1.2],
  [618, 62, 1.6],
  [694, 112, 1.9],
  [736, 70, 1.3],
  [112, 268, 1.5],
  [184, 344, 1.2],
  [248, 392, 1.7],
  [612, 326, 1.4],
  [688, 286, 1.2],
  [724, 378, 1.8],
  [432, 396, 1.1],
  [538, 384, 1.3],
] as const;

function CosmicDiagramArtwork({ order, reducedMotion }: { order: number; reducedMotion: boolean }) {
  const animated = !reducedMotion;

  return (
    <svg
      className={`qs-scene-svg ${animated ? "qs-scene-animated" : ""}`}
      viewBox="0 0 800 450"
      role="img"
      aria-label={`Ilustrasi konseptual adegan ${order}`}
    >
      <rect x="0" y="0" width="800" height="450" className="qs-svg-sky" />

      {STARS.map(([cx, cy, r], idx) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          className={`qs-svg-star ${idx % 3 === 0 ? "qs-svg-star-bright" : ""}`}
        />
      ))}

      {order === 1 ? (
        <g>
          <circle cx="400" cy="225" r="142" className="qs-svg-halo" />
          <circle cx="400" cy="225" r="112" className="qs-svg-planet-dark" />
          <path
            d="M 400 113 A 112 112 0 0 1 400 337 A 64 112 0 0 0 400 113 Z"
            className="qs-svg-planet-lit"
          />
          <circle cx="400" cy="225" r="112" className="qs-svg-planet-rim" />
          <path d="M 190 368 Q 400 318 610 368" className="qs-svg-horizon" />
          <circle cx="578" cy="148" r="24" className="qs-svg-sun-core" />
        </g>
      ) : null}

      {order === 2 ? (
        <g className="qs-scene-pulse">
          <circle cx="400" cy="225" r="168" className="qs-svg-sun-ring-outer" />
          <circle cx="400" cy="225" r="126" className="qs-svg-sun-ring-mid" />
          <circle cx="400" cy="225" r="92" className="qs-svg-sun-ring-inner" />
          <circle cx="400" cy="225" r="66" className="qs-svg-sun-core" />
        </g>
      ) : null}

      {order === 3 ? (
        <g>
          <circle cx="400" cy="225" r="128" className="qs-svg-halo" />
          <circle cx="400" cy="225" r="88" className="qs-svg-moon-body" />
          <circle cx="430" cy="208" r="76" className="qs-svg-sky" />
          <circle cx="352" cy="236" r="10" className="qs-svg-moon-crater" />
          <circle cx="364" cy="272" r="6" className="qs-svg-moon-crater" />
          <circle cx="348" cy="198" r="5" className="qs-svg-moon-crater" />
        </g>
      ) : null}

      {order === 4 ? (
        <g>
          <ellipse cx="400" cy="225" rx="258" ry="118" className="qs-svg-orbit-path" />
          <circle cx="400" cy="225" r="56" className="qs-svg-sun-ring-inner" />
          <circle cx="400" cy="225" r="34" className="qs-svg-sun-core" />

          <g className="qs-orbit-group">
            <circle cx="658" cy="225" r="52" className="qs-svg-moon-orbit" />
            <circle cx="658" cy="225" r="22" className="qs-svg-planet-dark" />
            <path
              d="M 658 203 A 22 22 0 0 0 658 247 A 10 22 0 0 1 658 203 Z"
              className="qs-svg-planet-lit"
            />
            <line x1="650" y1="194" x2="666" y2="256" className="qs-svg-axis-line" />
            <circle cx="658" cy="173" r="6" className="qs-svg-moon-body" />
          </g>

          <path d="M 185 182 Q 204 162 228 152" className="qs-svg-motion-arc" />
          <path d="M 615 268 Q 596 288 572 298" className="qs-svg-motion-arc" />
        </g>
      ) : null}

      {order === 5 ? (
        <g>
          <circle cx="400" cy="225" r="190" className="qs-svg-calm-ring" />
          <circle cx="400" cy="225" r="130" className="qs-svg-calm-ring" />
          <circle cx="240" cy="160" r="14" className="qs-svg-sun-ring-mid" />
          <circle cx="240" cy="160" r="7" className="qs-svg-sun-core" />
          <circle cx="566" cy="278" r="11" className="qs-svg-moon-body" />
          <line x1="258" y1="168" x2="546" y2="270" className="qs-svg-constellation" />
        </g>
      ) : null}
    </svg>
  );
}

function StillCrossfadeLayer({
  scenes,
  safeIndex,
  illustrationLabel,
  reducedMotion,
}: {
  scenes: readonly VisualStoryboardScene[];
  safeIndex: number;
  illustrationLabel: string;
  reducedMotion: boolean;
}) {
  return (
    <div className="qs-still-stack">
      {scenes.map((scene, index) => {
        if (!scene.previewImageUrl) return null;
        const active = index === safeIndex;
        const kbVariant = (index % 5) + 1;
        const classes = [
          "qs-still-layer",
          active ? "qs-still-active" : "",
          active && !reducedMotion ? `qs-kb-active qs-kb-${kbVariant}` : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          // biome-ignore lint/performance/noImgElement: Static export serves local 16:9 POC stills without Next image optimizer.
          <img
            key={scene.order}
            src={scene.previewImageUrl}
            alt={active ? `Ilustrasi diam adegan ${scene.order}: ${scene.title} (${illustrationLabel})` : ""}
            aria-hidden={!active}
            className={classes}
          />
        );
      })}
    </div>
  );
}

export function ScenePreviewStage({
  scenes,
  activeIndex,
  onSelectScene,
  onHide,
  illustrationLabel,
  reducedMotion,
  isPlaying,
  canPlayAudio,
  onTogglePlay,
  surahNumber,
  surahName,
  ayahNumber,
  arabicText,
  translationText,
  qariName,
  episodeRangeLabel,
  episodeTitle,
  episodeVerseLabel,
  episodeProgress = 0,
  followEpisode = true,
  onResumeFollow,
  hasSvgDiagram = false,
}: ScenePreviewStageProps) {
  const safeIndex = Math.min(Math.max(0, activeIndex), scenes.length - 1);
  const current = scenes[safeIndex];
  const hasStill = Boolean(current.previewImageUrl);
  const canToggleSvg = hasStill && hasSvgDiagram;
  const [visualMode, setVisualMode] = useState<"still" | "svg">("still");
  const showStill = hasStill && (!canToggleSvg || visualMode === "still");
  const progressPercent = Math.round(Math.min(1, Math.max(0, episodeProgress)) * 100);

  const [theaterOpen, setTheaterOpen] = useState(false);
  const theaterRef = useRef<HTMLDialogElement>(null);
  const theaterOpenerRef = useRef<HTMLElement | null>(null);
  const theaterTitleId = useId();

  useEffect(() => {
    const dialog = theaterRef.current;
    if (!dialog) return;
    if (theaterOpen && !dialog.open) {
      theaterOpenerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!theaterOpen && dialog.open) {
      dialog.close();
    }
  }, [theaterOpen]);

  return (
    <>
      <figure className="qs-media-figure">
        <div className="qs-media-aspect">
          {showStill ? (
            <StillCrossfadeLayer
              scenes={scenes}
              safeIndex={safeIndex}
              illustrationLabel={illustrationLabel}
              reducedMotion={reducedMotion}
            />
          ) : (
            <CosmicDiagramArtwork order={current.order} reducedMotion={reducedMotion} />
          )}
        </div>

        <figcaption className="qs-media-caption">
          <span>
            {showStill ? "Pratinjau ilustrasi diam POC (16:9)" : "Pratinjau diagram SVG lokal"} ·{" "}
            <strong>{illustrationLabel}</strong> · draf belum ditinjau D06
          </span>
          <div className="qs-button-row">
            <Button variant="secondary" onClick={() => setTheaterOpen(true)}>
              Mode teater
            </Button>
            {canToggleSvg ? (
              <Button variant="tertiary" onClick={() => setVisualMode(showStill ? "svg" : "still")}>
                {showStill ? "Lihat diagram SVG" : "Lihat ilustrasi"}
              </Button>
            ) : null}
            <Button variant="tertiary" onClick={onHide}>
              Sembunyikan visual
            </Button>
          </div>
        </figcaption>

        <fieldset className="qs-scene-controls" aria-label="Pilih adegan pratinjau">
          {scenes.map((scene, index) => {
            const active = index === safeIndex;
            return (
              <Button
                key={scene.order}
                variant={active ? "primary" : "secondary"}
                aria-pressed={active}
                onClick={() => onSelectScene(index)}
              >
                Adegan {scene.order}
              </Button>
            );
          })}
        </fieldset>

        <div className="qs-scene-detail">
          {episodeRangeLabel ? (
            <div className="qs-passage-progress">
              <div className="qs-passage-meta">
                <p className="qs-meta-note">
                  <strong>Episode {episodeRangeLabel}</strong>
                  {episodeTitle ? ` — ${episodeTitle}` : ""}
                </p>
                {episodeVerseLabel ? <p className="qs-meta-note">{episodeVerseLabel}</p> : null}
              </div>
              <div
                className="qs-passage-track"
                role="progressbar"
                aria-label="Progres dalam rentang ayat episode"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div className="qs-passage-fill" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          ) : null}
          <p className="qs-verse-ref">
            Adegan {current.order}/{scenes.length} · {current.title}
          </p>
          <p className="qs-meta-note">{current.focus}</p>
          <p className="qs-meta-note">
            <strong>Batas akurasi:</strong> {current.guard}
          </p>
          <div className="qs-button-row">
            <Button
              variant="secondary"
              disabled={safeIndex <= 0}
              onClick={() => onSelectScene(safeIndex - 1)}
            >
              ← Sebelumnya
            </Button>
            <Button
              variant="primary"
              disabled={!canPlayAudio}
              aria-pressed={isPlaying}
              onClick={onTogglePlay}
            >
              {isPlaying ? "Jeda tilawah" : `Putar tilawah ${surahNumber}:${ayahNumber}`}
            </Button>
            <Button
              variant="secondary"
              disabled={safeIndex >= scenes.length - 1}
              onClick={() => onSelectScene(safeIndex + 1)}
            >
              Berikutnya →
            </Button>
            {!followEpisode && onResumeFollow ? (
              <Button variant="tertiary" onClick={onResumeFollow}>
                Ikuti alur episode
              </Button>
            ) : null}
          </div>
        </div>
      </figure>

      <dialog
        ref={theaterRef}
        className="qs-theater-dialog"
        aria-labelledby={theaterTitleId}
        onCancel={(event) => {
          event.preventDefault();
          setTheaterOpen(false);
        }}
        onClose={() => {
          theaterOpenerRef.current?.focus();
          theaterOpenerRef.current = null;
        }}
      >
        <div className="qs-theater-layout">
          <div className="qs-theater-head">
            <p id={theaterTitleId} className="qs-verse-ref">
              Mode teater · {episodeRangeLabel ?? `${surahName} ${surahNumber}:${ayahNumber}`} ·{" "}
              {episodeVerseLabel ?? `Ayat ${ayahNumber}`} · Adegan {current.order}/{scenes.length}
            </p>
            <div className="qs-button-row">
              {canToggleSvg ? (
                <Button
                  variant="secondary"
                  onClick={() => setVisualMode(showStill ? "svg" : "still")}
                >
                  {showStill ? "Diagram SVG" : "Ilustrasi"}
                </Button>
              ) : null}
              <Button variant="secondary" onClick={() => setTheaterOpen(false)}>
                Tutup (Esc)
              </Button>
            </div>
          </div>

          <div className="qs-theater-stage">
            <div className="qs-media-aspect">
              {showStill ? (
                <StillCrossfadeLayer
                  scenes={scenes}
                  safeIndex={safeIndex}
                  illustrationLabel={illustrationLabel}
                  reducedMotion={reducedMotion}
                />
              ) : (
                <CosmicDiagramArtwork order={current.order} reducedMotion={reducedMotion} />
              )}
            </div>
          </div>

          <section className="qs-theater-overlay" aria-label="Teks ayat dan terjemahan terpisah">
            <p className="qs-meta-note">
              {illustrationLabel} · {current.title} · Qari: {qariName}
            </p>
            <p className="qs-arabic" lang="ar" dir="rtl">
              {arabicText}
            </p>
            {translationText ? <p className="qs-translation">{translationText}</p> : null}
          </section>

          <div className="qs-theater-controls">
            <Button
              variant="secondary"
              disabled={safeIndex <= 0}
              onClick={() => onSelectScene(safeIndex - 1)}
            >
              ← Sebelumnya
            </Button>
            <Button
              variant="primary"
              disabled={!canPlayAudio}
              aria-pressed={isPlaying}
              onClick={onTogglePlay}
            >
              {isPlaying ? "Jeda tilawah" : "Putar tilawah"}
            </Button>
            <Button
              variant="secondary"
              disabled={safeIndex >= scenes.length - 1}
              onClick={() => onSelectScene(safeIndex + 1)}
            >
              Berikutnya →
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
