"use client";

import Link from "next/link";
import { useState } from "react";
import { ContentAvailability } from "./ContentAvailability";
import { type ExperienceMode, ModeSwitch } from "./ModeSwitch";

const MODE_COPY: Record<
  ExperienceMode,
  { title: string; description: string; panelLabel: string; ctaLabel: string; href: string }
> = {
  read: {
    panelLabel: "Ringkasan mode Baca",
    title: "Baca & simak 114 surah",
    description:
      "Teks Arab, transliterasi opsional, terjemahan bahasa Indonesia, dan audio per ayat (6 qari) dimuat langsung dari EQuran.id API v2 dengan cache lokal sopan di browser.",
    ctaLabel: "Buka daftar surah",
    href: "/quran",
  },
  watch: {
    panelLabel: "Ringkasan mode Tonton",
    title: "Ruang visual video ilustrasi (Watch)",
    description:
      "Visualisasi ilustrasi per ayat sedang disiapkan terpisah dari teks suci (tanpa teks tertanam di video, tanpa autoplay). Anda tetap dapat membuka panggung Tonton dan menyimak tilawah per ayat.",
    ctaLabel: "Buka panggung Tonton (21:33)",
    href: "/quran/baca?surah=21&ayah=33&mode=watch",
  },
  learn: {
    panelLabel: "Ringkasan mode Pelajari",
    title: "Tafsir terpisah dari teks ayat",
    description:
      "Tafsir per ayat dimuat sesuai permintaan dari endpoint EQuran.id API v2 (sumber Kemenag RI) dan ditampilkan terpisah dari teks Arab dengan atribusi jelas.",
    ctaLabel: "Buka tafsir (1:1)",
    href: "/quran/baca?surah=1&ayah=1&mode=learn",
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
            <Link href={current.href} className="qs-btn qs-btn-primary">
              {current.ctaLabel}
            </Link>
          }
        />
      </div>
    </section>
  );
}
