"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { buildReaderHref } from "../lib/equran";
import {
  type DraftCompletenessFilter,
  VISUAL_CATEGORY_LABELS,
  type VisualEpisodeCategory,
  type VisualEpisodeItem,
  filterDraftEpisodes,
  formatEpisodeRange,
  getEpisodeThumbnailUrl,
  isDraftComplete,
} from "../lib/visual-episodes";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

const CATEGORY_OPTIONS: readonly { id: "all" | VisualEpisodeCategory; label: string }[] = [
  { id: "all", label: "Semua tema" },
  { id: "kosmos", label: VISUAL_CATEGORY_LABELS.kosmos },
  { id: "alam", label: VISUAL_CATEGORY_LABELS.alam },
  { id: "gurun", label: VISUAL_CATEGORY_LABELS.gurun },
];

const COMPLETENESS_OPTIONS: readonly { id: DraftCompletenessFilter; label: string }[] = [
  { id: "all", label: "Semua status" },
  { id: "complete", label: "Lengkap" },
  { id: "partial", label: "Parsial" },
];

export type ExploreDraftSectionProps = {
  episodes: readonly VisualEpisodeItem[];
};

export function ExploreDraftSection({ episodes }: ExploreDraftSectionProps) {
  const [category, setCategory] = useState<"all" | VisualEpisodeCategory>("all");
  const [completeness, setCompleteness] = useState<DraftCompletenessFilter>("all");

  const filtered = useMemo(
    () => filterDraftEpisodes(episodes, { category, completeness }),
    [episodes, category, completeness],
  );

  const hasActiveFilter = category !== "all" || completeness !== "all";
  const resetFilters = () => {
    setCategory("all");
    setCompleteness("all");
  };

  return (
    <section className="qs-section" aria-labelledby="draft-episodes-heading">
      <div className="qs-section-head">
        <h2 id="draft-episodes-heading" className="qs-section-title">
          Draf konsep storyboard ({filtered.length}/{episodes.length})
        </h2>
        <p className="qs-meta-note">
          Semua pratinjau masih berstatus draf (belum melalui tinjauan D06 maupun verifikasi hak
          aset D07).
        </p>
      </div>

      <div className="qs-filter-group">
        <fieldset className="qs-filter-row" aria-label="Filter tema episode visual">
          {CATEGORY_OPTIONS.map((option) => (
            <Button
              key={option.id}
              variant={category === option.id ? "primary" : "secondary"}
              aria-pressed={category === option.id}
              onClick={() => setCategory(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </fieldset>

        <fieldset className="qs-filter-row" aria-label="Filter kelengkapan draf">
          {COMPLETENESS_OPTIONS.map((option) => (
            <Button
              key={option.id}
              variant={completeness === option.id ? "primary" : "tertiary"}
              aria-pressed={completeness === option.id}
              onClick={() => setCompleteness(option.id)}
            >
              {option.label}
            </Button>
          ))}
          {hasActiveFilter ? (
            <Button variant="tertiary" onClick={resetFilters}>
              Reset filter
            </Button>
          ) : null}
        </fieldset>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada draf episode yang cocok"
          description="Kombinasi filter tema dan kelengkapan draf belum memiliki episode."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Tampilkan semua draf
            </Button>
          }
        />
      ) : (
        <ul className="qs-list" aria-label="Daftar draf episode visual">
          {filtered.map((episode) => {
            const thumb = getEpisodeThumbnailUrl(episode);
            const expectedCount = episode.expectedSceneCount ?? episode.scenes.length;
            const complete = isDraftComplete(episode);
            const watchHref = buildReaderHref({
              surah: episode.surah,
              ayah: episode.startAyah,
              mode: "watch",
            });

            return (
              <li key={episode.id} className="qs-episode-card">
                <Link href={watchHref} className="qs-episode-thumb" aria-label={`Buka ${episode.surahName} ${formatEpisodeRange(episode)} di mode Tonton`}>
                  {thumb ? (
                    // biome-ignore lint/performance/noImgElement: Static export serves local 16:9 POC stills without Next image optimizer.
                    <img
                      src={thumb}
                      alt={`Pratinjau adegan 1 ${episode.surahName} ${formatEpisodeRange(episode)} (${episode.illustrationLabel})`}
                      loading="lazy"
                      className="qs-episode-thumb-img"
                    />
                  ) : (
                    <span className="qs-episode-thumb-fallback">Belum ada pratinjau</span>
                  )}
                </Link>
                <div className="qs-episode-body">
                  <p className="qs-status-label">
                    {VISUAL_CATEGORY_LABELS[episode.category]} ·{" "}
                    {complete
                      ? `Draf lengkap (${episode.scenes.length}/${expectedCount} adegan)`
                      : `Draf parsial (${episode.scenes.length}/${expectedCount} adegan)`}
                  </p>
                  <h3 className="qs-episode-title">
                    {episode.surahName} {formatEpisodeRange(episode)} — {episode.title}
                  </h3>
                  <p className="qs-episode-desc">{episode.summary}</p>
                  <div className="qs-button-row">
                    <Link href={watchHref} className="qs-btn">
                      Lihat storyboard di mode Tonton
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
