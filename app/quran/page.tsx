import type { Metadata } from "next";
import { QuranDirectory } from "../components/QuranDirectory";

export const metadata: Metadata = {
  title: "Al-Qur’an — Qur’an Saku",
  description: "Daftar 114 surah Al-Qur’an dengan teks Arab, terjemahan, tafsir, dan audio per ayat.",
};

export default function QuranPage() {
  return <QuranDirectory />;
}
