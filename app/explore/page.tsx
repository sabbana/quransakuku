import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "../components/EmptyState";

export const metadata: Metadata = {
  title: "Jelajahi — Qur’an Saku",
  description: "Katalog publik konten Qur’an Saku yang telah terverifikasi dan dipublikasikan.",
};

const catalogAreas = [
  {
    title: "Bacaan Al-Qur’an",
    status: "Belum tersedia di rilis publik",
    description:
      "Menunggu verifikasi sumber resmi, peninjau berkualifikasi, dan izin tertulis offline (D01/D02) sebelum ditampilkan.",
  },
  {
    title: "Visual & Tilawah (Tonton)",
    status: "Belum tersedia",
    description:
      "Hanya rekaman qari berizin, timing ayat terverifikasi, dan visual yang telah ditinjau yang akan masuk ke katalog.",
  },
  {
    title: "Tafsir & Materi Belajar (Pelajari)",
    status: "Belum tersedia",
    description:
      "Terjemahan, tafsir, konteks ilmiah, dan refleksi dipisahkan secara jelas dengan rujukan dan lisensi resmi.",
  },
] as const;

export default function ExplorePage() {
  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Jelajahi</p>
        <h1 className="qs-page-title">Katalog terpublikasi</h1>
        <p className="qs-page-lead">
          Hanya materi yang telah diverifikasi dan disetujui yang tampil di sini — tanpa umpan
          rekomendasi otomatis, peringkat popularitas, atau pratinjau tiruan.
        </p>
      </header>

      <EmptyState
        title="Belum ada konten yang dipublikasikan"
        description="Saat edisi bacaan, rekaman tilawah, atau materi belajar lolos peninjauan dan lisensi, daftar kurasi akan muncul di halaman ini."
        action={
          <Link href="/" className="qs-btn">
            Kembali ke Beranda
          </Link>
        }
      />

      <section className="qs-section" aria-labelledby="catalog-status-heading">
        <h2 id="catalog-status-heading" className="qs-section-title">
          Status setiap ruang
        </h2>
        <ul className="qs-list">
          {catalogAreas.map(({ title, status, description }) => (
            <li key={title} className="qs-list-row">
              <h3>{title}</h3>
              <span className="qs-status-label">{status}</span>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
