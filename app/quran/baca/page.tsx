import type { Metadata } from "next";
import { Suspense } from "react";
import { QuranReader } from "../../components/QuranReader";
import { Skeleton } from "../../components/Skeleton";

export const metadata: Metadata = {
  title: "Baca Al-Qur’an — Qur’an Saku",
  description: "Baca, simak tilawah per ayat, tonton visual ilustrasi, dan pelajari tafsir Al-Qur’an.",
};

export default function QuranReaderPage() {
  return (
    <Suspense
      fallback={
        <section className="qs-page" aria-busy="true" aria-label="Memuat pembaca">
          <Skeleton height="3rem" width="14rem" />
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </section>
      }
    >
      <QuranReader />
    </Suspense>
  );
}
