export type VisualEpisodeStatus = "draft" | "in_review" | "approved" | "published" | "withdrawn";

export type VisualEpisodeCategory = "kosmos" | "alam" | "gurun";

export const VISUAL_CATEGORY_LABELS: Record<VisualEpisodeCategory, string> = {
  kosmos: "Langit & Kosmos",
  alam: "Alam & Bumi",
  gurun: "Gurun & Cakrawala",
};

export type DraftCompletenessFilter = "all" | "complete" | "partial";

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
  category: VisualEpisodeCategory;
  expectedSceneCount?: number;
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
    category: "kosmos",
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
  {
    id: "poc-rahman-55-19-20",
    surah: 55,
    startAyah: 19,
    endAyah: 20,
    surahName: "Ar-Rahman",
    title: "Dua lautan yang bertemu dan batas alami",
    styleLabel: "Ilustrasi dokumenter alam",
    category: "alam",
    status: "draft",
    summary:
      "Kerangka 5 adegan ilustratif alam dengan 5 foto/ilustrasi diam 16:9 pratinjau POC. Tidak mengklaim lokasi geografis spesifik maupun tafsir tambahan, dan menunggu tinjauan independen (D06).",
    illustrationLabel: "Ilustrasi alam konseptual",
    scenes: [
      {
        order: 1,
        title: "Pertemuan dua lautan",
        focus: "Tampilan udara tenang dua warna air laut berbeda yang bertemu dalam lengkungan halus.",
        guard: "Jangan melabeli sebagai bukti lokasi geografis tunggal tanpa rujukan ilmiah terverifikasi.",
        previewImageUrl: "/media/rahman-55-19-20/scene-01-two-seas-aerial.jpg",
      },
      {
        order: 2,
        title: "Batas alami antar arus",
        focus: "Perspektif atas lurus menampilkan batas pertemuan warna air dan riak halus.",
        guard: "Tetap bersifat ilustratif; tanpa teks atau penanda angka tertanam di dalam gambar.",
        previewImageUrl: "/media/rahman-55-19-20/scene-02-distinct-currents.jpg",
      },
      {
        order: 3,
        title: "Cakrawala laut tenang",
        focus: "Pandangan luas laut datar menuju cakrawala lembut saat pagi.",
        guard: "Tanpa kapal, figur manusia, atau klaim visual spekulatif.",
        previewImageUrl: "/media/rahman-55-19-20/scene-03-calm-horizon.jpg",
      },
      {
        order: 4,
        title: "Aliran selat melengkung",
        focus: "Sudut pandang tinggi memperlihatkan dua rona air mengalir berdampingan.",
        guard: "Hindari klaim fisika kelautan berlebihan; biarkan tafsir terpisah di mode Pelajari.",
        previewImageUrl: "/media/rahman-55-19-20/scene-04-strait-currents.jpg",
      },
      {
        order: 5,
        title: "Laut reflektif di waktu senja",
        focus: "Penutup tenang dengan laut gelap dan langit berbintang tipis untuk ruang refleksi.",
        guard: "Tanpa musik latar, tanpa teks tertanam, tanpa efek mencolok.",
        previewImageUrl: "/media/rahman-55-19-20/scene-05-ocean-dusk.jpg",
      },
    ],
  },
  {
    id: "poc-mulk-67-3-4",
    surah: 67,
    startAyah: 1,
    endAyah: 5,
    surahName: "Al-Mulk",
    title: "Lapisan atmosfer dan keteraturan langit malam",
    styleLabel: "Ilustrasi langit & kosmos",
    category: "kosmos",
    status: "draft",
    summary:
      "Draf episode passage-based lengkap (5/5 gambar diam 16:9 selesai): lapisan atmosfer Bumi, langit senja berlapis, hamparan bintang malam, simetri kosmos jauh, dan keheningan langit malam. Menunggu tinjauan independen (D06) dan verifikasi hak aset (D07).",
    illustrationLabel: "Ilustrasi — tidak berskala",
    scenes: [
      {
        order: 1,
        title: "Lapisan atmosfer Bumi",
        focus: "Lengkungan Bumi dengan lapisan atmosfer bening yang memudar halus ke angkasa gelap.",
        guard: "Bersifat ilustratif; bukan penggambaran literal alam gaib atau tujuh langit (BR06).",
        previewImageUrl: "/media/mulk-67-3-4/scene-01-layered-atmosphere.jpg",
      },
      {
        order: 2,
        title: "Langit senja berlapis",
        focus: "Transisi tenang cahaya senja lembut menuju lapisan langit biru tua dan malam.",
        guard: "Tetap bersifat ilustratif; tanpa teks tertanam, tanpa dramatisasi berlebihan (BR03/BR06).",
        previewImageUrl: "/media/mulk-67-3-4/scene-02-twilight-canopy.jpg",
      },
      {
        order: 3,
        title: "Hamparan bintang malam",
        focus: "Bentangan langit malam tenang dengan gugus bintang seimbang dan kontras alami.",
        guard: "Tanpa teks, garis rasi buatan, atau warna neon berlebihan.",
        previewImageUrl: "/media/mulk-67-3-4/scene-03-ordered-starfield.jpg",
      },
      {
        order: 4,
        title: "Simetri kosmos jauh",
        focus: "Ruang galaksi jauh dalam warna alami lembut untuk menonjolkan ketenangan dan keteraturan.",
        guard: "Bersifat ilustratif, tidak berskala, dan tidak mengklaim tafsir sains spesifik.",
        previewImageUrl: "/media/mulk-67-3-4/scene-04-deep-cosmos-symmetry.jpg",
      },
      {
        order: 5,
        title: "Keheningan langit malam",
        focus: "Ruang langit gelap yang tenang memberi waktu perenungan bersama tilawah.",
        guard: "Tanpa musik latar, tanpa teks tertanam, tanpa efek mencolok.",
        previewImageUrl: "/media/mulk-67-3-4/scene-05-quiet-night.jpg",
      },
    ],
  },
  {
    id: "poc-naba-78-6-16",
    surah: 78,
    startAyah: 6,
    endAyah: 16,
    surahName: "An-Naba",
    title: "Bumi, gunung, malam, siang, hujan, dan kehidupan alam",
    styleLabel: "Ilustrasi lanskap alam dokumenter",
    category: "alam",
    status: "draft",
    summary:
      "Draf episode passage-based lengkap (6/6 gambar diam 16:9 selesai): hamparan Bumi, jajaran pegunungan, pergantian malam, cahaya siang, awan hujan, dan hamparan hijau dengan aliran air. Menunggu tinjauan independen (D06) dan verifikasi hak aset (D07).",
    illustrationLabel: "Ilustrasi alam konseptual",
    scenes: [
      {
        order: 1,
        title: "Hamparan Bumi",
        focus: "Lanskap dataran dan lembah luas dari sudut pandang udara pagi yang tenang.",
        guard: "Murni lanskap ilustratif tanpa klaim lokasi atau teks tertanam (BR03/BR06).",
        previewImageUrl: "/media/naba-78-6-16/scene-01-expansive-earth.jpg",
      },
      {
        order: 2,
        title: "Jajaran pegunungan",
        focus: "Puncak gunung kokoh berbalut kabut tipis dan cahaya pagi alami.",
        guard: "Tidak menyertakan klaim geologi di luar lingkup ilustratif.",
        previewImageUrl: "/media/naba-78-6-16/scene-02-steady-mountains.jpg",
      },
      {
        order: 3,
        title: "Pergantian malam",
        focus: "Cakrawala senja meredup menjadi langit biru malam tenang di atas perbukitan.",
        guard: "Tanpa lampu buatan, figur manusia, atau efek mencolok.",
        previewImageUrl: "/media/naba-78-6-16/scene-03-restful-night.jpg",
      },
      {
        order: 4,
        title: "Cahaya siang",
        focus: "Sinar matahari pagi lembut menyapu perbukitan hijau dan lembah berkabut.",
        guard: "Tanpa lens flare berlebihan atau teks tertanam.",
        previewImageUrl: "/media/naba-78-6-16/scene-04-morning-light.jpg",
      },
      {
        order: 5,
        title: "Awan & turunnya hujan",
        focus: "Awan lembut berlapis menurunkan tirai hujan halus di atas lereng pegunungan.",
        guard: "Tanpa petir dramatis atau suasana badai menakutkan.",
        previewImageUrl: "/media/naba-78-6-16/scene-05-rain-clouds.jpg",
      },
      {
        order: 6,
        title: "Hamparan hijau & air",
        focus: "Aliran sungai jernih melewati bebatuan dan pepohonan rimbun sebagai penutup tenang.",
        guard: "Tanpa musik latar, tanpa teks tertanam, tanpa klaim tafsir tambahan.",
        previewImageUrl: "/media/naba-78-6-16/scene-06-living-valleys.jpg",
      },
    ],
  },
  {
    id: "poc-ghasyiyah-88-17-20",
    surah: 88,
    startAyah: 17,
    endAyah: 20,
    surahName: "Al-Ghasyiyah",
    title: "Unta di padang pasir, langit, gunung, dan hamparan Bumi",
    styleLabel: "Ilustrasi dokumenter alam gurun",
    category: "gurun",
    status: "draft",
    summary:
      "Draf episode passage-based lengkap (4/4 gambar diam 16:9 selesai): padang pasir dengan unta dari kejauhan, langit luas, pegunungan batu kokoh, dan hamparan dataran Bumi. Menunggu tinjauan independen (D06) dan verifikasi hak aset (D07).",
    illustrationLabel: "Ilustrasi alam konseptual",
    scenes: [
      {
        order: 1,
        title: "Padang pasir terbuka",
        focus: "Tiga unta liar berjalan tenang di punggung bukit pasir dari kejauhan di cahaya pagi lembut.",
        guard: "Tanpa pengendara, figur manusia, atau klaim anatomi di dalam gambar (BR03/BR06).",
        previewImageUrl: "/media/ghasyiyah-88-17-20/scene-01-desert-camel.jpg",
      },
      {
        order: 2,
        title: "Langit luas",
        focus: "Bentangan langit biru lembut dengan awan tipis tinggi di atas cakrawala gurun datar.",
        guard: "Tanpa efek dramatis, tanpa pesawat, dan tanpa teks tertanam.",
        previewImageUrl: "/media/ghasyiyah-88-17-20/scene-02-open-sky.jpg",
      },
      {
        order: 3,
        title: "Pegunungan kokoh",
        focus: "Tebing dan punggung gunung batu di tepi dataran gurun berlatar cahaya pagi alami.",
        guard: "Bersifat ilustratif tanpa dramatisasi atau teks tertanam.",
        previewImageUrl: "/media/ghasyiyah-88-17-20/scene-03-firm-mountains.jpg",
      },
      {
        order: 4,
        title: "Hamparan Bumi",
        focus: "Dataran pasir dan kerikil luas menuju garis cakrawala tenang sebagai penutup.",
        guard: "Tanpa musik latar, tanpa jejak kendaraan, tanpa teks tertanam.",
        previewImageUrl: "/media/ghasyiyah-88-17-20/scene-04-spread-earth.jpg",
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

export type EpisodeVersePosition = {
  verseIndex: number;
  totalVerses: number;
  label: string;
};

export function formatEpisodeRange(
  episode: Pick<VisualEpisodeItem, "surah" | "startAyah" | "endAyah">,
): string {
  if (episode.endAyah <= episode.startAyah) {
    return `${episode.surah}:${episode.startAyah}`;
  }
  return `${episode.surah}:${episode.startAyah}–${episode.endAyah}`;
}

export function getEpisodeVersePosition(
  episode: Pick<VisualEpisodeItem, "startAyah" | "endAyah">,
  ayahNumber: number,
): EpisodeVersePosition {
  const totalVerses = Math.max(1, episode.endAyah - episode.startAyah + 1);
  const clampedAyah = Math.min(Math.max(ayahNumber, episode.startAyah), episode.endAyah);
  const verseIndex = clampedAyah - episode.startAyah + 1;
  const label =
    totalVerses === 1
      ? `Ayat ${clampedAyah} · episode 1 ayat`
      : `Ayat ${clampedAyah} · ${verseIndex} dari ${totalVerses} dalam episode`;
  return { verseIndex, totalVerses, label };
}

/**
 * Maps the active ayah and its intra-ayah playback progress (0..1) smoothly
 * across the entire passage range of an episode so scenes flow continuously.
 */
export function computeEpisodeProgress(
  episode: Pick<VisualEpisodeItem, "startAyah" | "endAyah">,
  ayahNumber: number,
  ayahPlaybackProgress = 0,
): number {
  const { verseIndex, totalVerses } = getEpisodeVersePosition(episode, ayahNumber);
  const clampedPlayback = Number.isFinite(ayahPlaybackProgress)
    ? Math.min(0.999, Math.max(0, ayahPlaybackProgress))
    : 0;
  return Math.min(0.999, Math.max(0, (verseIndex - 1 + clampedPlayback) / totalVerses));
}

export function computeEpisodeSceneIndex(
  episode: Pick<VisualEpisodeItem, "startAyah" | "endAyah" | "scenes">,
  ayahNumber: number,
  ayahPlaybackProgress = 0,
): number {
  if (episode.scenes.length <= 1) return 0;
  const progress = computeEpisodeProgress(episode, ayahNumber, ayahPlaybackProgress);
  return Math.min(episode.scenes.length - 1, Math.floor(progress * episode.scenes.length));
}

export function getEpisodeThumbnailUrl(episode: Pick<VisualEpisodeItem, "scenes">): string | null {
  for (const scene of episode.scenes) {
    if (scene.previewImageUrl && isSafeMediaUrl(scene.previewImageUrl)) {
      return scene.previewImageUrl;
    }
  }
  return null;
}

export function isDraftComplete(
  episode: Pick<VisualEpisodeItem, "scenes" | "expectedSceneCount">,
): boolean {
  const expected = episode.expectedSceneCount ?? episode.scenes.length;
  return episode.scenes.length >= expected;
}

export function filterDraftEpisodes(
  episodes: readonly VisualEpisodeItem[],
  options: {
    category: "all" | VisualEpisodeCategory;
    completeness: DraftCompletenessFilter;
  },
): VisualEpisodeItem[] {
  return episodes.filter((episode) => {
    if (options.category !== "all" && episode.category !== options.category) return false;
    if (options.completeness === "complete" && !isDraftComplete(episode)) return false;
    if (options.completeness === "partial" && isDraftComplete(episode)) return false;
    return true;
  });
}
