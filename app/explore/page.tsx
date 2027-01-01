import type { Metadata } from "next";
import { ExploreCatalog } from "../components/ExploreCatalog";

export const metadata: Metadata = {
  title: "Jelajahi — Qur’an Saku",
  description: "Katalog episode visual ilustrasi Qur’an Saku dan standar integritas visual.",
};

export default function ExplorePage() {
  return <ExploreCatalog />;
}
