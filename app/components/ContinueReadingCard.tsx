"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type ReaderExperienceMode, buildReaderHref } from "../lib/equran";
import { type HistoryRecord, getLastReadEntry, loadUserLibrary } from "../lib/user-library";

const MODE_LABELS: Record<ReaderExperienceMode, string> = {
  read: "Baca",
  watch: "Tonton",
  learn: "Pelajari",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatWhen(at: number): string {
  const date = new Date(at);
  return Number.isFinite(date.getTime()) ? dateFormatter.format(date) : "";
}

export function ContinueReadingCard() {
  const [lastRead, setLastRead] = useState<HistoryRecord | null>(null);

  useEffect(() => {
    const sync = () => setLastRead(getLastReadEntry(loadUserLibrary()));
    sync();
    window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, []);

  if (!lastRead) return null;

  return (
    <section className="qs-continue-card" aria-label="Lanjutkan membaca">
      <div className="qs-continue-text">
        <p className="qs-continue-eyebrow">Lanjutkan terakhir dibuka</p>
        <h2 className="qs-continue-title">
          {lastRead.surahName} {lastRead.surah}:{lastRead.ayah}
        </h2>
        <p className="qs-meta-note">
          Mode {MODE_LABELS[lastRead.mode]}
          {formatWhen(lastRead.at) ? ` · ${formatWhen(lastRead.at)}` : ""}
        </p>
      </div>
      <Link
        href={buildReaderHref({
          surah: lastRead.surah,
          ayah: lastRead.ayah,
          mode: lastRead.mode,
        })}
        className="qs-btn qs-btn-primary"
      >
        Lanjutkan
      </Link>
    </section>
  );
}
