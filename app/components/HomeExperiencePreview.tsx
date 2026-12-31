"use client";

import Link from "next/link";
import { useState } from "react";
import { ContentAvailability } from "./ContentAvailability";
import { type ExperienceMode, ModeSwitch } from "./ModeSwitch";

const MODE_COPY: Record<
  ExperienceMode,
  { title: string; description: string; panelLabel: string }
> = {
  read: {
    panelLabel: "Status mode Baca",
    title: "Bacaan Al-Qur’an belum tersedia",
    description:
      "Teks mushaf, terjemahan, dan tata letak halaman pada aplikasi publik menunggu verifikasi sumber resmi, peninjau berkualifikasi, serta izin tertulis.",
  },
  watch: {
    panelLabel: "Status mode Tonton",
    title: "Visual pendamping dan tilawah belum tersedia",
    description:
      "Mode Tonton membutuhkan rekaman qari berizin, penanda waktu ayat terverifikasi, serta tinjauan konten sebelum dipublikasikan. Tidak ada pemutaran otomatis.",
  },
  learn: {
    panelLabel: "Status mode Pelajari",
    title: "Tafsir dan materi pembelajaran belum tersedia",
    description:
      "Materi terjemahan, tafsir, konteks ilmiah, dan rujukan hanya ditampilkan setelah tinjauan manusia dan pencatatan lisensi selesai. Tidak ada tafsir otomatis.",
  },
};

const MODE_OPTIONS = [
  { id: "read" as const, label: "Baca", panelId: "mode-panel-read" },
  { id: "watch" as const, label: "Tonton", panelId: "mode-panel-watch" },
  { id: "learn" as const, label: "Pelajari", panelId: "mode-panel-learn" },
];

export function HomeExperiencePreview() {
  const [mode, setMode] = useState<ExperienceMode>("read");
  const current = MODE_COPY[mode];

  return (
    <section className="qs-section" aria-label="Mode pengalaman Qur’an Saku">
      <ModeSwitch
        value={mode}
        onChange={setMode}
        options={MODE_OPTIONS}
        ariaLabel="Mode Qur’an Saku"
      />
      <div id={`mode-panel-${mode}`} role="tabpanel" aria-label={current.panelLabel}>
        <ContentAvailability
          title={current.title}
          description={current.description}
          action={
            <Link href="/settings" className="qs-btn">
              Atur tema &amp; tampilan
            </Link>
          }
        />
      </div>
    </section>
  );
}
