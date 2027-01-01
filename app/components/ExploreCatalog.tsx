import Link from "next/link";
import { buildReaderHref } from "../lib/equran";
import {
  formatEpisodeRange,
  listDraftEpisodes,
  listPublishedEpisodes,
} from "../lib/visual-episodes";
import { EmptyState } from "./EmptyState";

const visualRules = [
  {
    title: "Tanpa teks tertanam di dalam video (BR03)",
    description:
      "Teks Arab dan terjemahan Indonesia selalu ditampilkan sebagai lapisan terpisah di luar frame agar tetap tajam, bisa dibesarkan, dan akurat.",
  },
  {
    title: "Batasan visual syar’i (BR06)",
    description:
      "Tidak ada penggambaran Allah maupun nabi/rasul. Visualisasi kosmik atau sejarah wajib diberi label ilustratif (mis. Visualisasi tidak berskala).",
  },
  {
    title: "Ramah gerak & tanpa autoplay (BR07)",
    description:
      "Pengguna dengan preferensi reduced motion otomatis menerima gambar diam (still fallback). Tidak ada pemutaran otomatis, iklan, atau umpan peringkat.",
  },
  {
    title: "Sumber data & atribusi jelas (ADR 008)",
    description:
      "Teks Arab, terjemahan, tafsir, dan audio per ayat dimuat dari EQuran.id API v2; aset visual ilustrasi dikelola terpisah oleh Qur’an Saku.",
  },
] as const;

export function ExploreCatalog() {
  const published = listPublishedEpisodes();
  const drafts = listDraftEpisodes();

  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Jelajahi</p>
        <h1 className="qs-page-title">Katalog visual ilustrasi</h1>
        <p className="qs-page-lead">
          Hanya episode visual yang telah selesai diproduksi dan ditinjau yang dapat diputar —
          tanpa video stok tiruan, tanpa umpan algoritma, dan tanpa peringkat popularitas.
        </p>
      </header>

      <section className="qs-section" aria-labelledby="published-episodes-heading">
        <h2 id="published-episodes-heading" className="qs-section-title">
          Episode terpublikasi ({published.length})
        </h2>
        {published.length === 0 ? (
          <EmptyState
            title="Belum ada video ilustrasi yang dipublikasikan"
            description="Saat episode pertama selesai diproduksi dan ditinjau, pemutar visualnya akan muncul di sini. Sementara itu seluruh 114 surah, terjemahan, tafsir, dan audio per ayat sudah dapat diakses."
            action={
              <Link href="/quran" className="qs-btn qs-btn-primary">
                Buka 114 Surah
              </Link>
            }
          />
        ) : (
          <ul className="qs-list">
            {published.map((episode) => (
              <li key={episode.id}>
                <Link
                  href={buildReaderHref({
                    surah: episode.surah,
                    ayah: episode.startAyah,
                    mode: "watch",
                  })}
                  className="qs-link-row"
                >
                  <span className="qs-link-row-text">
                    <span className="qs-status-label">{episode.styleLabel}</span>
                    <span className="qs-link-row-title">
                      {episode.surahName} {formatEpisodeRange(episode)} — {episode.title}
                    </span>
                    <span className="qs-link-row-desc">{episode.summary}</span>
                  </span>
                  <span className="qs-link-row-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {drafts.length > 0 ? (
        <section className="qs-section" aria-labelledby="draft-episodes-heading">
          <h2 id="draft-episodes-heading" className="qs-section-title">
            Draf konsep storyboard ({drafts.length})
          </h2>
          <ul className="qs-list">
            {drafts.map((episode) => (
              <li key={episode.id} className="qs-list-row">
                <span className="qs-status-label">
                  Draf konsep · belum ada aset video ({episode.illustrationLabel})
                </span>
                <h3>
                  {episode.surahName} {formatEpisodeRange(episode)} — {episode.title}
                </h3>
                <p>{episode.summary}</p>
                <div className="qs-button-row">
                  <Link
                    href={buildReaderHref({
                      surah: episode.surah,
                      ayah: episode.startAyah,
                      mode: "watch",
                    })}
                    className="qs-btn"
                  >
                    Lihat storyboard di mode Tonton
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="qs-section" aria-labelledby="visual-standards-heading">
        <h2 id="visual-standards-heading" className="qs-section-title">
          Standar integritas visual
        </h2>
        <ul className="qs-list">
          {visualRules.map(({ title, description }) => (
            <li key={title} className="qs-list-row">
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
