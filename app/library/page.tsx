import type { Metadata } from "next";
import Link from "next/link";
import { ContentAvailability } from "../components/ContentAvailability";
import { EmptyState } from "../components/EmptyState";

export const metadata: Metadata = {
  title: "Koleksi — Qur’an Saku",
  description: "Bookmark, catatan pribadi, riwayat baca, dan unduhan luring lokal.",
};

const collections = [
  {
    title: "Bookmark",
    description: "Penanda ayat yang tersimpan lokal per edisi di perangkat ini. Belum ada data.",
  },
  {
    title: "Catatan pribadi",
    description:
      "Refleksi pribadi tetap privat di perangkat Anda dan tidak dikirim ke server. Belum ada catatan.",
  },
  {
    title: "Riwayat baca",
    description: "Daftar kunjungan bacaan terakhir tanpa pelacakan akun. Belum ada riwayat.",
  },
] as const;

export default function LibraryPage() {
  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Koleksi</p>
        <h1 className="qs-page-title">Ruang pribadi lokal</h1>
        <p className="qs-page-lead">
          Bookmark, catatan pribadi, riwayat baca, dan paket luring disimpan langsung di perangkat
          Anda tanpa login wajib.
        </p>
      </header>

      <EmptyState
        title="Koleksi Anda masih kosong"
        description="Belum ada edisi Al-Qur’an publik yang aktif pada aplikasi ini, sehingga bookmark, catatan, dan riwayat belum dibuat."
        action={
          <Link href="/explore" className="qs-btn">
            Lihat status katalog
          </Link>
        }
      />

      <section className="qs-section" aria-labelledby="library-collections-heading">
        <h2 id="library-collections-heading" className="qs-section-title">
          Ringkasan koleksi lokal
        </h2>
        <ul className="qs-list">
          {collections.map(({ title, description }) => (
            <li key={title} className="qs-list-row">
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <ContentAvailability
        title="Unduhan luring belum tersedia"
        description="Paket edisi terverifikasi (dengan pemeriksaan checksum SHA-256) akan tersedia setelah izin dan peninjauan selesai. Perangkat yang luring tidak dapat menerima penarikan konten seketika sampai kembali terhubung."
      />
    </div>
  );
}
