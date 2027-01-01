import type { Metadata } from "next";
import { LibraryView } from "../components/LibraryView";

export const metadata: Metadata = {
  title: "Koleksi — Qur’an Saku",
  description: "Bookmark, catatan pribadi, riwayat baca, dan cadangan JSON lokal di perangkat Anda.",
};

export default function LibraryPage() {
  return <LibraryView />;
}
