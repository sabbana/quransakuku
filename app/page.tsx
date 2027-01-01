import Link from "next/link";
import { ContinueReadingCard } from "./components/ContinueReadingCard";
import { HomeExperiencePreview } from "./components/HomeExperiencePreview";

const shortcuts = [
  {
    href: "/explore",
    title: "Jelajahi",
    description: "Status ketersediaan katalog Baca, Tonton, dan Pelajari.",
  },
  {
    href: "/library",
    title: "Koleksi",
    description: "Bookmark, catatan pribadi, riwayat baca, dan unduhan luring.",
  },
  {
    href: "/settings",
    title: "Pengaturan",
    description: "Pilih palet tema, mode terang/gelap/sistem, dan informasi lisensi.",
  },
] as const;

export default function Home() {
  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Beranda</p>
        <h1 className="qs-page-title qs-page-title-brand">Qur’an Saku</h1>
        <p className="qs-page-lead">
          Ruang untuk membaca, menyimak, dan belajar Al-Qur’an.
        </p>
      </header>

      <ContinueReadingCard />

      <HomeExperiencePreview />

      <section className="qs-section" aria-labelledby="home-shortcuts-heading">
        <h2 id="home-shortcuts-heading" className="qs-section-title">
          Ruang utama
        </h2>
        <ul className="qs-list">
          {shortcuts.map(({ href, title, description }) => (
            <li key={href}>
              <Link href={href} className="qs-link-row">
                <span className="qs-link-row-text">
                  <span className="qs-link-row-title">{title}</span>
                  <span className="qs-link-row-desc">{description}</span>
                </span>
                <span className="qs-link-row-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
