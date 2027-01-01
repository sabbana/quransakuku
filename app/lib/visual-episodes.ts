export type VisualEpisodeStatus = "draft" | "in_review" | "approved" | "published" | "withdrawn";

export type VisualStoryboardScene = {
  order: number;
  title: string;
  focus: string;
  guard: string;
  previewImageUrl?: string;
};

export type VisualMediaAsset = {
  id: string;
  kind: "still" | "motion-with-still-fallback";
  url: string;
  stillFallbackId?: string;
  label: string;
  embeddedText: false;
};

export type VisualEpisodeManifest = {
  contentId: string;
  contentVersion: string;
  assets: VisualMediaAsset[];
  defaultAssetId: string;
};

export type VisualEpisodeItem = {
  id: string;
  surah: number;
  startAyah: number;
  endAyah: number;
  surahName: string;
  title: string;
  styleLabel: string;
  status: VisualEpisodeStatus;
  summary: string;
  illustrationLabel: string;
  scenes: VisualStoryboardScene[];
  manifest?: VisualMediaAsset extends never ? never : VisualEpisodeManifest;
};

/**
 * Curated catalog of illustrative visual episodes.
 * Only episodes with status === "published" AND a valid verified manifest are
 * rendered as playable media in Watch mode. No fake video files or stock loops.
 */
export const VISUAL_EPISODES: readonly VisualEpisodeItem[] = [
  {
    id: "poc-anbiya-21-33",
    surah: 21,
    startAyah: 33,
    endAyah: 33,
    surahName: "Al-Anbiya",
    title: "Siang, malam, matahari, bulan, dan gerak orbit",
    styleLabel: "Ilustrasi kosmik dokumenter",
    status: "draft",
    summary:
      "Kerangka storyboard 5 adegan netral dengan 5 gambar ilustrasi diam (still) 16:9 pratinjau POC. Belum berupa video gerak final, belum melalui tinjauan peninjau independen (D06), dan belum mengklaim tafsir apa pun.",
    illustrationLabel: "Visualisasi tidak berskala",
    scenes: [
      {
        order: 1,
        title: "Siang & malam di Bumi",
        focus: "Pergantian batas terang dan bayangan secara tenang pada permukaan Bumi.",
        guard: "Tanpa efek dramatis berlebihan dan tanpa teks tertanam.",
        previewImageUrl: "/media/anbiya-21-33/scene-01-earth-day-night.jpg",
      },
      {
        order: 2,
        title: "Matahari",
        focus: "Perspektif astronomi luas dengan pencahayaan alami yang lembut.",
        guard: "Tidak menyiratkan klaim astrofisika di luar lingkup ilustratif.",
        previewImageUrl: "/media/anbiya-21-33/scene-02-sun.jpg",
      },
      {
        order: 3,
        title: "Bulan",
        focus: "Tampilan Bulan yang tenang dengan latar ruang gelap sederhana.",
        guard: "Sediakan gambar diam (still fallback) untuk mode reduced motion.",
        previewImageUrl: "/media/anbiya-21-33/scene-03-moon.jpg",
      },
      {
        order: 4,
        title: "Gerak orbit",
        focus: "Diagram/visual kosmik bersih yang memperlihatkan lintasan gerak halus.",
        guard:
          "Wajib membedakan rotasi dari orbit, berlabel 'Visualisasi tidak berskala', dan tidak mengklaim ayat menetapkan mekanika tata surya modern.",
        previewImageUrl: "/media/anbiya-21-33/scene-04-orbit.jpg",
      },
      {
        order: 5,
        title: "Ruang luas reflektif",
        focus: "Penutup tenang berlatar bintang dengan ruang lapang untuk overlay teks.",
        guard: "Tanpa potongan mendadak, tanpa musik latar, tanpa teks tertanam.",
        previewImageUrl: "/media/anbiya-21-33/scene-05-reflective-space.jpg",
      },
    ],
  },
];

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidPublishedEpisode(episode: VisualEpisodeItem): boolean {
  if (episode.status !== "published" || !episode.manifest) return false;
  const { assets, defaultAssetId } = episode.manifest;
  if (assets.length === 0) return false;

  const byId = new Map(assets.map((asset) => [asset.id, asset]));
  if (!byId.has(defaultAssetId)) return false;

  for (const asset of assets) {
    if (asset.embeddedText !== false || !isSafeMediaUrl(asset.url)) return false;
    if (asset.kind === "motion-with-still-fallback") {
      const fallback = asset.stillFallbackId ? byId.get(asset.stillFallbackId) : undefined;
      if (fallback?.kind !== "still" || fallback.id === asset.id) return false;
    }
  }
  return true;
}

export function listPublishedEpisodes(
  episodes: readonly VisualEpisodeItem[] = VISUAL_EPISODES,
): VisualEpisodeItem[] {
  return episodes.filter(isValidPublishedEpisode);
}

export function listDraftEpisodes(
  episodes: readonly VisualEpisodeItem[] = VISUAL_EPISODES,
): VisualEpisodeItem[] {
  return episodes.filter((episode) => episode.status !== "published" && episode.status !== "withdrawn");
}

function coversVerse(episode: VisualEpisodeItem, surah: number, ayah: number): boolean {
  return episode.surah === surah && ayah >= episode.startAyah && ayah <= episode.endAyah;
}

export function findPublishedEpisodeForVerse(
  surah: number,
  ayah: number,
  episodes: readonly VisualEpisodeItem[] = VISUAL_EPISODES,
): VisualEpisodeItem | null {
  return listPublishedEpisodes(episodes).find((item) => coversVerse(item, surah, ayah)) ?? null;
}

export function findDraftEpisodeForVerse(
  surah: number,
  ayah: number,
  episodes: readonly VisualEpisodeItem[] = VISUAL_EPISODES,
): VisualEpisodeItem | null {
  return listDraftEpisodes(episodes).find((item) => coversVerse(item, surah, ayah)) ?? null;
}

export function resolveDisplayAsset(
  manifest: VisualEpisodeManifest,
  reducedMotion: boolean,
): VisualMediaAsset | null {
  const byId = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  const primary = byId.get(manifest.defaultAssetId);
  if (!primary) return null;
  if (reducedMotion && primary.kind === "motion-with-still-fallback" && primary.stillFallbackId) {
    return byId.get(primary.stillFallbackId) ?? primary;
  }
  return primary;
}
