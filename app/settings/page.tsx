import type { Metadata } from "next";
import { ThemePicker } from "../components/ThemePicker";

export const metadata: Metadata = {
  title: "Pengaturan — Qur’an Saku",
  description: "Tema tampilan, aksesibilitas, privasi lokal, dan informasi lisensi Qur’an Saku.",
};

const infoSections = [
  {
    title: "Bahasa & tipografi",
    description:
      "Bahasa antarmuka saat ini Bahasa Indonesia (siap multi-bahasa dan tata letak RTL). Font antarmuka menggunakan system-ui; font Arab self-hosted akan diaktifkan pada pembaca publik bersama edisi terverifikasi.",
  },
  {
    title: "Aksesibilitas & gerak",
    description:
      "Seluruh palet memenuhi kontras WCAG 2.2 AA (>= 4,5:1), target sentuh minimal 48px, navigasi keyboard lengkap, serta menghormati preferensi reduced motion sistem secara otomatis.",
  },
  {
    title: "Privasi & penyimpanan lokal",
    description:
      "Preferensi tema disimpan secara lokal di browser (localStorage) tanpa akun, iklan, atau pelacakan. Jika penyimpanan diblokir atau rusak, aplikasi tetap berjalan dengan tema bawaan Sakinah.",
  },
  {
    title: "Lisensi & atribusi",
    description:
      "Kode sumber Qur’an Saku berlisensi GNU AGPL-3.0. Teks Al-Qur’an, terjemahan, tafsir, rekaman audio, dan aset visual pihak ketiga tetap mengikuti lisensi resminya masing-masing.",
  },
] as const;

export default function SettingsPage() {
  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Pengaturan</p>
        <h1 className="qs-page-title">Tampilan &amp; preferensi</h1>
        <p className="qs-page-lead">
          Pilih mode warna dan salah satu dari enam palet tema yang diusulkan. Perubahan berlaku
          seketika dan tersimpan lokal di perangkat ini.
        </p>
      </header>

      <section className="qs-section" aria-labelledby="theme-section-heading">
        <h2 id="theme-section-heading" className="qs-section-title">
          Tema tampilan
        </h2>
        <ThemePicker />
      </section>

      <section className="qs-section" aria-labelledby="settings-info-heading">
        <h2 id="settings-info-heading" className="qs-section-title">
          Informasi aplikasi
        </h2>
        <ul className="qs-list">
          {infoSections.map(({ title, description }) => (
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
