import {
  EQURAN_API_BASE,
  SURAH_DETAIL_TTL_MS,
  SURAH_LIST_TTL_MS,
  type SurahDetail,
  type SurahSummary,
  type SurahTafsir,
  isCacheFresh,
  parseSurahDetailResponse,
  parseSurahListResponse,
  parseTafsirResponse,
} from "./equran";

const DB_NAME = "quran-saku-equran-cache";
const DB_VERSION = 1;
const STORE_NAME = "responses";

type CacheRecord<T> = {
  key: string;
  savedAt: number;
  data: T;
};

export type FetchResult<T> = {
  data: T;
  source: "network" | "cache" | "stale-cache";
  savedAt: number;
};

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB tidak tersedia."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Gagal membuka cache."));
  });
}

async function readCache<T>(key: string): Promise<CacheRecord<T> | null> {
  try {
    const db = await openCacheDb();
    try {
      return await new Promise<CacheRecord<T> | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const request = tx.objectStore(STORE_NAME).get(key);
        request.onsuccess = () => resolve((request.result as CacheRecord<T> | undefined) ?? null);
        request.onerror = () => reject(request.error ?? new Error("Gagal membaca cache."));
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

async function writeCache<T>(key: string, data: T, savedAt: number): Promise<void> {
  try {
    const db = await openCacheDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put({ key, savedAt, data } satisfies CacheRecord<T>);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("Gagal menyimpan cache."));
      });
    } finally {
      db.close();
    }
  } catch {
    // Reading remains usable even if IndexedDB is blocked or over quota.
  }
}

async function fetchWithPoliteCache<T>(
  key: string,
  url: string,
  ttlMs: number,
  parser: (raw: unknown) => T,
  forceRefresh = false,
): Promise<FetchResult<T>> {
  const cached = await readCache<T>(key);
  if (!forceRefresh && cached && isCacheFresh(cached.savedAt, ttlMs)) {
    return { data: cached.data, source: "cache", savedAt: cached.savedAt };
  }

  try {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const parsed = parser(await response.json());
    const savedAt = Date.now();
    await writeCache(key, parsed, savedAt);
    return { data: parsed, source: "network", savedAt };
  } catch (error) {
    if (cached) {
      return { data: cached.data, source: "stale-cache", savedAt: cached.savedAt };
    }
    throw error;
  }
}

export function getSurahList(forceRefresh = false): Promise<FetchResult<SurahSummary[]>> {
  return fetchWithPoliteCache(
    "surah-list",
    `${EQURAN_API_BASE}/surat`,
    SURAH_LIST_TTL_MS,
    parseSurahListResponse,
    forceRefresh,
  );
}

export function getSurahDetail(
  surah: number,
  forceRefresh = false,
): Promise<FetchResult<SurahDetail>> {
  return fetchWithPoliteCache(
    `surah:${surah}`,
    `${EQURAN_API_BASE}/surat/${surah}`,
    SURAH_DETAIL_TTL_MS,
    parseSurahDetailResponse,
    forceRefresh,
  );
}

export function getSurahTafsir(
  surah: number,
  forceRefresh = false,
): Promise<FetchResult<SurahTafsir>> {
  return fetchWithPoliteCache(
    `tafsir:${surah}`,
    `${EQURAN_API_BASE}/tafsir/${surah}`,
    SURAH_DETAIL_TTL_MS,
    parseTafsirResponse,
    forceRefresh,
  );
}
