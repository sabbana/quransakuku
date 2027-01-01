export const EQURAN_API_BASE = "https://equran.id/api/v2";
export const EQURAN_AUDIO_ORIGIN = "https://cdn.equran.id/";
export const SURAH_LIST_TTL_MS = 24 * 60 * 60 * 1000;
export const SURAH_DETAIL_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type QariId = "01" | "02" | "03" | "04" | "05" | "06";

export type QariOption = {
  id: QariId;
  name: string;
};

export const EQURAN_QARIS: readonly QariOption[] = [
  { id: "01", name: "Abdullah Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim" },
  { id: "03", name: "Abdurrahman as-Sudais" },
  { id: "04", name: "Ibrahim Al-Dossari" },
  { id: "05", name: "Misyari Rasyid Al-Afasi" },
  { id: "06", name: "Yasser Al-Dosari" },
];

export const DEFAULT_QARI_ID: QariId = "05";

export type AudioMap = Partial<Record<QariId, string>>;

export type SurahSummary = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: AudioMap;
};

export type AyatItem = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: AudioMap;
};

export type SurahRef = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
};

export type SurahDetail = SurahSummary & {
  ayat: AyatItem[];
  suratSelanjutnya: SurahRef | false;
  suratSebelumnya: SurahRef | false;
};

export type TafsirItem = {
  ayat: number;
  teks: string;
};

export type SurahTafsir = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  tafsir: TafsirItem[];
};

export type ReaderExperienceMode = "read" | "watch" | "learn";

export type ReaderRouteParams = {
  surah: number;
  ayah: number;
  mode: ReaderExperienceMode;
};

const VALID_QARI_IDS = new Set<string>(EQURAN_QARIS.map((qari) => qari.id));
const VALID_MODES = new Set<string>(["read", "watch", "learn"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isSurahNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 114;
}

export function isAllowedAudioUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && value.startsWith(EQURAN_AUDIO_ORIGIN);
  } catch {
    return false;
  }
}

function parseAudioMap(raw: unknown): AudioMap {
  if (!isRecord(raw)) return {};
  const out: AudioMap = {};
  for (const [key, value] of Object.entries(raw)) {
    if (VALID_QARI_IDS.has(key) && isAllowedAudioUrl(value)) {
      out[key as QariId] = value;
    }
  }
  return out;
}

function parseSurahSummaryFields(raw: unknown): SurahSummary | null {
  if (!isRecord(raw)) return null;
  if (!isSurahNumber(raw.nomor)) return null;
  if (!isNonEmptyString(raw.nama) || !isNonEmptyString(raw.namaLatin)) return null;
  if (typeof raw.jumlahAyat !== "number" || !Number.isInteger(raw.jumlahAyat) || raw.jumlahAyat < 1) {
    return null;
  }
  return {
    nomor: raw.nomor,
    nama: raw.nama,
    namaLatin: raw.namaLatin,
    jumlahAyat: raw.jumlahAyat,
    tempatTurun: typeof raw.tempatTurun === "string" ? raw.tempatTurun : "",
    arti: typeof raw.arti === "string" ? raw.arti : "",
    deskripsi: typeof raw.deskripsi === "string" ? raw.deskripsi : "",
    audioFull: parseAudioMap(raw.audioFull),
  };
}

function parseSurahRef(raw: unknown): SurahRef | false {
  if (raw === false || raw === null || raw === undefined) return false;
  if (!isRecord(raw) || !isSurahNumber(raw.nomor) || !isNonEmptyString(raw.namaLatin)) return false;
  if (typeof raw.jumlahAyat !== "number" || !Number.isInteger(raw.jumlahAyat) || raw.jumlahAyat < 1) {
    return false;
  }
  return {
    nomor: raw.nomor,
    nama: typeof raw.nama === "string" ? raw.nama : "",
    namaLatin: raw.namaLatin,
    jumlahAyat: raw.jumlahAyat,
    tempatTurun: typeof raw.tempatTurun === "string" ? raw.tempatTurun : "",
  };
}

export function parseSurahListResponse(raw: unknown): SurahSummary[] {
  if (!isRecord(raw) || raw.code !== 200 || !Array.isArray(raw.data)) {
    throw new Error("Respons daftar surah dari EQuran.id tidak valid.");
  }
  const surahs: SurahSummary[] = [];
  for (const item of raw.data) {
    const parsed = parseSurahSummaryFields(item);
    if (!parsed) {
      throw new Error("Data surah dari EQuran.id tidak lengkap.");
    }
    surahs.push(parsed);
  }
  if (surahs.length !== 114) {
    throw new Error(`Jumlah surah tidak sesuai (${surahs.length}/114).`);
  }
  return surahs;
}

export function parseSurahDetailResponse(raw: unknown): SurahDetail {
  if (!isRecord(raw) || raw.code !== 200 || !isRecord(raw.data)) {
    throw new Error("Respons detail surah dari EQuran.id tidak valid.");
  }
  const summary = parseSurahSummaryFields(raw.data);
  if (!summary || !Array.isArray(raw.data.ayat)) {
    throw new Error("Detail ayat surah dari EQuran.id tidak valid.");
  }
  const ayat: AyatItem[] = [];
  for (const item of raw.data.ayat) {
    if (
      !isRecord(item) ||
      typeof item.nomorAyat !== "number" ||
      !Number.isInteger(item.nomorAyat) ||
      item.nomorAyat < 1 ||
      !isNonEmptyString(item.teksArab)
    ) {
      throw new Error("Format ayat dari EQuran.id tidak valid.");
    }
    ayat.push({
      nomorAyat: item.nomorAyat,
      // Canonical Arabic preserved verbatim — never altered or normalized.
      teksArab: item.teksArab,
      teksLatin: typeof item.teksLatin === "string" ? item.teksLatin : "",
      teksIndonesia: typeof item.teksIndonesia === "string" ? item.teksIndonesia : "",
      audio: parseAudioMap(item.audio),
    });
  }
  if (ayat.length !== summary.jumlahAyat) {
    throw new Error(`Jumlah ayat tidak sesuai (${ayat.length}/${summary.jumlahAyat}).`);
  }
  return {
    ...summary,
    ayat,
    suratSelanjutnya: parseSurahRef(raw.data.suratSelanjutnya),
    suratSebelumnya: parseSurahRef(raw.data.suratSebelumnya),
  };
}

export function parseTafsirResponse(raw: unknown): SurahTafsir {
  if (!isRecord(raw) || raw.code !== 200 || !isRecord(raw.data)) {
    throw new Error("Respons tafsir dari EQuran.id tidak valid.");
  }
  const summary = parseSurahSummaryFields(raw.data);
  if (!summary || !Array.isArray(raw.data.tafsir)) {
    throw new Error("Data tafsir dari EQuran.id tidak valid.");
  }
  const tafsir: TafsirItem[] = [];
  for (const item of raw.data.tafsir) {
    if (
      !isRecord(item) ||
      typeof item.ayat !== "number" ||
      !Number.isInteger(item.ayat) ||
      item.ayat < 1 ||
      !isNonEmptyString(item.teks)
    ) {
      throw new Error("Format item tafsir dari EQuran.id tidak valid.");
    }
    tafsir.push({ ayat: item.ayat, teks: item.teks });
  }
  return {
    nomor: summary.nomor,
    nama: summary.nama,
    namaLatin: summary.namaLatin,
    jumlahAyat: summary.jumlahAyat,
    tempatTurun: summary.tempatTurun,
    arti: summary.arti,
    deskripsi: summary.deskripsi,
    tafsir,
  };
}

export function filterSurahs(surahs: readonly SurahSummary[], query: string): SurahSummary[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [...surahs];
  const numeric = /^\d+$/.test(trimmed) ? Number.parseInt(trimmed, 10) : null;
  return surahs.filter((surah) => {
    if (numeric !== null && surah.nomor === numeric) return true;
    return (
      surah.namaLatin.toLowerCase().includes(trimmed) ||
      surah.arti.toLowerCase().includes(trimmed) ||
      surah.tempatTurun.toLowerCase().includes(trimmed) ||
      surah.nama.includes(query.trim())
    );
  });
}

export function parseReaderParams(params: {
  get(name: string): string | null;
}): ReaderRouteParams {
  const rawSurah = Number.parseInt(params.get("surah") ?? "", 10);
  const rawAyah = Number.parseInt(params.get("ayah") ?? "", 10);
  const rawMode = params.get("mode");
  return {
    surah: Number.isInteger(rawSurah) && rawSurah >= 1 && rawSurah <= 114 ? rawSurah : 1,
    ayah: Number.isInteger(rawAyah) && rawAyah >= 1 ? rawAyah : 1,
    mode: rawMode && VALID_MODES.has(rawMode) ? (rawMode as ReaderExperienceMode) : "read",
  };
}

export function buildReaderHref(params: Partial<ReaderRouteParams> & { surah: number }): string {
  const query = new URLSearchParams();
  query.set("surah", String(params.surah));
  if (params.ayah && params.ayah >= 1) query.set("ayah", String(params.ayah));
  if (params.mode && params.mode !== "read") query.set("mode", params.mode);
  return `/quran/baca?${query.toString()}`;
}

export function isCacheFresh(savedAt: number, ttlMs: number, now: number = Date.now()): boolean {
  return Number.isFinite(savedAt) && savedAt <= now && now - savedAt < ttlMs;
}

export type VerseJumpResult =
  | { ok: true; surah: number; ayah: number }
  | { ok: false; error: string };

export function parseVerseJump(
  raw: string,
  surahs?: readonly SurahSummary[],
): VerseJumpResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan nomor surah atau format surah:ayat (mis. 2:255)." };
  }
  const match = trimmed.match(/^(\d{1,3})(?:\s*[:./\s]\s*(\d{1,3}))?$/);
  if (!match) {
    return { ok: false, error: "Format tidak dikenali. Gunakan contoh seperti 2:255, 55:19, atau 36." };
  }
  const surah = Number.parseInt(match[1], 10);
  const ayah = match[2] ? Number.parseInt(match[2], 10) : 1;
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
    return { ok: false, error: "Nomor surah harus antara 1 sampai 114." };
  }
  if (!Number.isInteger(ayah) || ayah < 1) {
    return { ok: false, error: "Nomor ayat harus minimal 1." };
  }
  if (surahs) {
    const info = surahs.find((item) => item.nomor === surah);
    if (info && ayah > info.jumlahAyat) {
      return {
        ok: false,
        error: `Surah ${info.namaLatin} (${surah}) hanya memiliki ${info.jumlahAyat} ayat.`,
      };
    }
  }
  return { ok: true, surah, ayah };
}
