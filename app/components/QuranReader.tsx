"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EQURAN_QARIS,
  type QariId,
  type ReaderExperienceMode,
  type SurahDetail,
  type SurahTafsir,
  buildReaderHref,
  parseReaderParams,
} from "../lib/equran";
import { type FetchResult, getSurahDetail, getSurahTafsir } from "../lib/equran-cache";
import {
  ARABIC_FONT_OPTIONS,
  type ArabicFont,
  type ArabicSize,
  DEFAULT_READING_PREFS,
  READING_PREFS_STORAGE_KEY,
  type ReadingPrefs,
  applyReadingPrefs,
  parseReadingPrefs,
  stepArabicSize,
} from "../lib/reading-prefs";
import {
  MAX_NOTE_LENGTH,
  type UserLibrarySnapshot,
  deleteNoteItem,
  emptyLibrarySnapshot,
  loadUserLibrary,
  makeVerseKey,
  recordHistoryItem,
  saveUserLibrary,
  toggleBookmarkItem,
  upsertNoteItem,
} from "../lib/user-library";
import { Button } from "./Button";
import { ContentAvailability } from "./ContentAvailability";
import { Dialog } from "./Dialog";
import { EmptyState } from "./EmptyState";
import { ModeSwitch } from "./ModeSwitch";
import { Skeleton } from "./Skeleton";

const MODE_OPTIONS = [
  { id: "read" as const, label: "Baca", panelId: "reader-panel-read" },
  { id: "watch" as const, label: "Tonton", panelId: "reader-panel-watch" },
  { id: "learn" as const, label: "Pelajari", panelId: "reader-panel-learn" },
];

export function QuranReader() {
  const searchParams = useSearchParams();
  const initialParams = useMemo(() => parseReaderParams(searchParams), [searchParams]);

  const [surahNumber, setSurahNumber] = useState(initialParams.surah);
  const [activeAyah, setActiveAyah] = useState(initialParams.ayah);
  const [mode, setMode] = useState<ReaderExperienceMode>(initialParams.mode);

  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_READING_PREFS);
  const [detailResult, setDetailResult] = useState<FetchResult<SurahDetail> | null>(null);
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [tafsirResult, setTafsirResult] = useState<FetchResult<SurahTafsir> | null>(null);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioStatus, setAudioStatus] = useState("");
  const [continueOnEnd, setContinueOnEnd] = useState(true);
  const userInitiatedPlayRef = useRef(false);

  const [library, setLibrary] = useState<UserLibrarySnapshot>(emptyLibrarySnapshot);
  const [libraryReady, setLibraryReady] = useState(false);
  const [libraryFeedback, setLibraryFeedback] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteError, setNoteError] = useState("");
  const noteParamHandledRef = useRef(false);

  // Sync URL query params when navigating between surahs via links
  useEffect(() => {
    setSurahNumber(initialParams.surah);
    setActiveAyah(initialParams.ayah);
    setMode(initialParams.mode);
  }, [initialParams.surah, initialParams.ayah, initialParams.mode]);

  // Load saved reading prefs and local library safely
  useEffect(() => {
    try {
      const loaded = parseReadingPrefs(localStorage.getItem(READING_PREFS_STORAGE_KEY));
      setPrefs(loaded);
      applyReadingPrefs(loaded);
    } catch {
      applyReadingPrefs(DEFAULT_READING_PREFS);
    }
    setLibrary(loadUserLibrary());
    setLibraryReady(true);
  }, []);

  const updatePrefs = useCallback((patch: Partial<ReadingPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      applyReadingPrefs(next);
      try {
        localStorage.setItem(READING_PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Keep reading usable even when storage is blocked.
      }
      return next;
    });
  }, []);

  const syncUrl = useCallback(
    (nextSurah: number, nextAyah: number, nextMode: ReaderExperienceMode) => {
      if (typeof window === "undefined") return;
      const href = buildReaderHref({ surah: nextSurah, ayah: nextAyah, mode: nextMode });
      window.history.replaceState(null, "", href);
    },
    [],
  );

  const loadSurah = useCallback(async (target: number, forceRefresh = false) => {
    setDetailLoading(true);
    setDetailError(null);
    setTafsirResult(null);
    setTafsirError(null);
    setIsPlaying(false);
    userInitiatedPlayRef.current = false;
    setAudioStatus("");
    try {
      const next = await getSurahDetail(target, forceRefresh);
      setDetailResult(next);
      setActiveAyah((current) => Math.min(Math.max(1, current), next.data.jumlahAyat));
    } catch {
      setDetailResult(null);
      setDetailError(
        "Surah belum dapat dimuat dari EQuran.id. Periksa koneksi internet Anda lalu coba lagi.",
      );
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSurah(surahNumber, false);
  }, [surahNumber, loadSurah]);

  const loadTafsir = useCallback(async (target: number, forceRefresh = false) => {
    setTafsirLoading(true);
    setTafsirError(null);
    try {
      const next = await getSurahTafsir(target, forceRefresh);
      setTafsirResult(next);
    } catch {
      setTafsirError(
        "Tafsir belum dapat dimuat dari EQuran.id. Periksa koneksi internet Anda lalu coba lagi.",
      );
    } finally {
      setTafsirLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === "learn" && detailResult?.data.nomor === surahNumber && !tafsirResult && !tafsirLoading && !tafsirError) {
      void loadTafsir(surahNumber, false);
    }
  }, [mode, detailResult, surahNumber, tafsirResult, tafsirLoading, tafsirError, loadTafsir]);

  const surah = detailResult?.data ?? null;
  const activeVerse = useMemo(
    () => surah?.ayat.find((item) => item.nomorAyat === activeAyah) ?? surah?.ayat[0] ?? null,
    [surah, activeAyah],
  );
  const activeTafsir = useMemo(
    () => tafsirResult?.data.tafsir.find((item) => item.ayat === activeAyah) ?? null,
    [tafsirResult, activeAyah],
  );
  const activeAudioUrl = activeVerse?.audio[prefs.qariId] ?? "";

  const selectAyah = useCallback(
    (ayahNum: number, autoPlayIfActive = false) => {
      if (!surah) return;
      const clamped = Math.min(Math.max(1, ayahNum), surah.jumlahAyat);
      setActiveAyah(clamped);
      syncUrl(surah.nomor, clamped, mode);
      setAudioStatus("");
      if (autoPlayIfActive) {
        userInitiatedPlayRef.current = true;
      } else {
        userInitiatedPlayRef.current = false;
        audioRef.current?.pause();
        setIsPlaying(false);
      }
    },
    [surah, mode, syncUrl],
  );

  const handleModeChange = useCallback(
    (nextMode: ReaderExperienceMode) => {
      setMode(nextMode);
      if (surah) syncUrl(surah.nomor, activeAyah, nextMode);
    },
    [surah, activeAyah, syncUrl],
  );

  // Sync audio element src when ayah or qari changes (never autoplay on load!)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!activeAudioUrl) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      setIsPlaying(false);
      return;
    }
    if (audio.src !== activeAudioUrl) {
      audio.src = activeAudioUrl;
      audio.load();
    }
    if (userInitiatedPlayRef.current) {
      audio.play().catch(() => {
        userInitiatedPlayRef.current = false;
        setIsPlaying(false);
        setAudioStatus("Audio tidak dapat diputar saat ini. Periksa koneksi internet Anda.");
      });
    }
  }, [activeAudioUrl]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeAudioUrl) {
      setAudioStatus("Audio untuk ayat/qari ini belum tersedia.");
      return;
    }
    if (isPlaying) {
      userInitiatedPlayRef.current = false;
      audio.pause();
      setIsPlaying(false);
      setAudioStatus("");
      return;
    }
    setAudioStatus("");
    userInitiatedPlayRef.current = true;
    audio.src = audio.src || activeAudioUrl;
    audio.play().catch(() => {
      userInitiatedPlayRef.current = false;
      setIsPlaying(false);
      setAudioStatus("Audio tidak dapat diputar saat ini. Periksa koneksi internet Anda.");
    });
  }, [activeAudioUrl, isPlaying]);

  const handleAudioEnded = useCallback(() => {
    if (continueOnEnd && surah && activeAyah < surah.jumlahAyat) {
      selectAyah(activeAyah + 1, true);
    } else {
      userInitiatedPlayRef.current = false;
      setIsPlaying(false);
    }
  }, [continueOnEnd, surah, activeAyah, selectAyah]);

  const handleQariChange = useCallback(
    (nextQari: QariId) => {
      const keepPlaying = isPlaying;
      updatePrefs({ qariId: nextQari });
      // Preserve active surah:ayah per BR08 — never keep raw playback time.
      userInitiatedPlayRef.current = keepPlaying;
      setAudioStatus("");
    },
    [isPlaying, updatePrefs],
  );

  const selectedQariName = EQURAN_QARIS.find((item) => item.id === prefs.qariId)?.name ?? "";

  const bookmarkedIds = useMemo(
    () => new Set(library.bookmarks.map((item) => item.id)),
    [library.bookmarks],
  );
  const notesById = useMemo(
    () => new Map(library.notes.map((item) => [item.id, item])),
    [library.notes],
  );
  const activeKey = surah ? makeVerseKey(surah.nomor, activeAyah) : "";
  const activeBookmarked = bookmarkedIds.has(activeKey);
  const activeNote = notesById.get(activeKey) ?? null;

  const commitLibrary = useCallback((next: UserLibrarySnapshot): boolean => {
    setLibrary(next);
    return saveUserLibrary(next);
  }, []);

  // Record local reading history on surah/ayah/mode view (never sends over network)
  useEffect(() => {
    if (!libraryReady || !surah) return;
    setLibrary((prev) => {
      const latest = loadUserLibrary();
      const base = latest.bookmarks.length || latest.notes.length || latest.history.length ? latest : prev;
      const next: UserLibrarySnapshot = {
        ...base,
        history: recordHistoryItem(base.history, {
          surah: surah.nomor,
          ayah: activeAyah,
          surahName: surah.namaLatin,
          mode,
        }),
      };
      saveUserLibrary(next);
      return next;
    });
  }, [libraryReady, surah, activeAyah, mode]);

  // Open note dialog directly if navigated with ?note=1
  useEffect(() => {
    if (!libraryReady || !surah || noteParamHandledRef.current) return;
    if (searchParams.get("note") === "1") {
      noteParamHandledRef.current = true;
      const key = makeVerseKey(surah.nomor, activeAyah);
      const existing = library.notes.find((item) => item.id === key);
      setNoteDraft(existing?.text ?? "");
      setNoteError("");
      setNoteOpen(true);
    }
  }, [libraryReady, surah, activeAyah, library.notes, searchParams]);

  const handleToggleBookmark = useCallback(
    (ayahNum: number) => {
      if (!surah) return;
      const latest = loadUserLibrary();
      const { next: bookmarks, added } = toggleBookmarkItem(latest.bookmarks, {
        surah: surah.nomor,
        ayah: ayahNum,
        surahName: surah.namaLatin,
      });
      const ok = commitLibrary({ ...latest, bookmarks });
      setLibraryFeedback(
        ok
          ? added
            ? `Bookmark disimpan untuk ${surah.namaLatin} ${surah.nomor}:${ayahNum}.`
            : `Bookmark dihapus untuk ${surah.namaLatin} ${surah.nomor}:${ayahNum}.`
          : "Penyimpanan lokal diblokir; bookmark hanya tersimpan sementara.",
      );
    },
    [surah, commitLibrary],
  );

  const openNoteEditor = useCallback(
    (ayahNum: number) => {
      if (!surah) return;
      if (ayahNum !== activeAyah) selectAyah(ayahNum, false);
      const existing = notesById.get(makeVerseKey(surah.nomor, ayahNum));
      setNoteDraft(existing?.text ?? "");
      setNoteError("");
      setNoteOpen(true);
    },
    [surah, activeAyah, notesById, selectAyah],
  );

  const handleSaveNote = useCallback(() => {
    if (!surah) return;
    const latest = loadUserLibrary();
    const res = upsertNoteItem(latest.notes, {
      surah: surah.nomor,
      ayah: activeAyah,
      surahName: surah.namaLatin,
      text: noteDraft,
    });
    if (!res.ok) {
      setNoteError(res.error);
      return;
    }
    const ok = commitLibrary({ ...latest, notes: res.next });
    setNoteOpen(false);
    setLibraryFeedback(
      ok
        ? `Catatan disimpan lokal untuk ${surah.namaLatin} ${surah.nomor}:${activeAyah}.`
        : "Penyimpanan lokal diblokir; catatan hanya tersimpan sementara.",
    );
  }, [surah, activeAyah, noteDraft, commitLibrary]);

  const handleDeleteNote = useCallback(() => {
    if (!surah) return;
    const latest = loadUserLibrary();
    const id = makeVerseKey(surah.nomor, activeAyah);
    const ok = commitLibrary({ ...latest, notes: deleteNoteItem(latest.notes, id) });
    setNoteOpen(false);
    setNoteDraft("");
    setLibraryFeedback(
      ok
        ? `Catatan dihapus untuk ${surah.namaLatin} ${surah.nomor}:${activeAyah}.`
        : "Penyimpanan lokal diblokir.",
    );
  }, [surah, activeAyah, commitLibrary]);

  if (detailLoading && !surah) {
    return (
      <div className="qs-page">
        <header className="qs-page-header">
          <Link href="/quran" className="qs-back-link">
            ← Daftar surah
          </Link>
          <Skeleton height="2.25rem" width="14rem" />
          <Skeleton height="1.25rem" width="10rem" />
        </header>
        <section className="qs-skeleton-list" aria-busy="true" aria-label="Memuat ayat">
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </section>
      </div>
    );
  }

  if (detailError || !surah || !activeVerse) {
    return (
      <div className="qs-page">
        <header className="qs-page-header">
          <Link href="/quran" className="qs-back-link">
            ← Daftar surah
          </Link>
          <h1 className="qs-page-title">Surah {surahNumber}</h1>
        </header>
        <EmptyState
          title="Gagal memuat surah"
          description={detailError ?? "Data surah tidak tersedia."}
          action={
            <Button variant="primary" onClick={() => void loadSurah(surahNumber, true)}>
              Coba lagi
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="qs-page">
      {/* Hidden native audio element — never autoplays on load (BR07) */}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleAudioEnded}
        onError={() => {
          userInitiatedPlayRef.current = false;
          setIsPlaying(false);
          setAudioStatus("Gagal memuat berkas audio dari cdn.equran.id.");
        }}
      >
        <track kind="captions" />
      </audio>

      <header className="qs-reader-header">
        <div className="qs-reader-top">
          <Link href="/quran" className="qs-back-link">
            ← Daftar surah
          </Link>
          <span className="qs-surah-ar-lg" lang="ar" dir="rtl">
            {surah.nama}
          </span>
        </div>
        <h1 className="qs-page-title">
          {surah.nomor}. {surah.namaLatin}
        </h1>
        <p className="qs-page-lead">
          {surah.arti} · {surah.jumlahAyat} ayat
          {surah.tempatTurun ? ` · ${surah.tempatTurun}` : ""}
        </p>
        {detailResult?.source !== "network" ? (
          <p className="qs-meta-note" role="status">
            {detailResult?.source === "stale-cache"
              ? "Menampilkan cache luring sementara (EQuran.id sedang tidak terjangkau)."
              : "Dimuat dari cache lokal browser."}
          </p>
        ) : null}
      </header>

      <section className="qs-section" aria-label="Kontrol pembaca">
        <ModeSwitch
          value={mode}
          onChange={handleModeChange}
          options={MODE_OPTIONS}
          ariaLabel="Mode pembaca Al-Qur’an"
        />

        <section className="qs-audio-bar" aria-label="Pemutar tilawah per ayat">
          <div className="qs-audio-controls">
            <Button
              variant="primary"
              aria-pressed={isPlaying}
              onClick={togglePlay}
              disabled={!activeAudioUrl}
            >
              {isPlaying ? "Jeda" : "Putar"} {surah.nomor}:{activeAyah}
            </Button>
            <Button
              variant="secondary"
              aria-label="Ayat sebelumnya"
              disabled={activeAyah <= 1}
              onClick={() => selectAyah(activeAyah - 1, isPlaying)}
            >
              ‹
            </Button>
            <Button
              variant="secondary"
              aria-label="Ayat berikutnya"
              disabled={activeAyah >= surah.jumlahAyat}
              onClick={() => selectAyah(activeAyah + 1, isPlaying)}
            >
              ›
            </Button>
            <label className="qs-qari-field">
              <span className="qs-sr-only">Pilih qari</span>
              <select
                className="qs-select"
                value={prefs.qariId}
                onChange={(event) => handleQariChange(event.target.value as QariId)}
              >
                {EQURAN_QARIS.map((qari) => (
                  <option key={qari.id} value={qari.id}>
                    {qari.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {audioStatus ? (
            <p className="qs-meta-note" role="status">
              {audioStatus}
            </p>
          ) : null}
        </section>

        <div className="qs-button-row">
          <Button
            variant={activeBookmarked ? "primary" : "secondary"}
            aria-pressed={activeBookmarked}
            onClick={() => handleToggleBookmark(activeAyah)}
          >
            {activeBookmarked ? "Ditandai" : "Tandai"} {surah.nomor}:{activeAyah}
          </Button>
          <Button
            variant="secondary"
            onClick={() => openNoteEditor(activeAyah)}
          >
            {activeNote ? "Edit catatan" : "Tambah catatan"}
          </Button>
          <Link href="/library" className="qs-btn qs-btn-tertiary">
            Lihat Koleksi
          </Link>
        </div>
        {libraryFeedback ? (
          <p className="qs-meta-note" role="status">
            {libraryFeedback}
          </p>
        ) : null}

        <details className="qs-details">
          <summary>Pengaturan baca</summary>
          <div className="qs-details-body">
            <div className="qs-prefs-grid">
              <label className="qs-field">
                <span>Font Arab</span>
                <select
                  className="qs-select"
                  value={prefs.arabicFont}
                  onChange={(event) => updatePrefs({ arabicFont: event.target.value as ArabicFont })}
                >
                  {ARABIC_FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="qs-field">
                <span>Ukuran Arab</span>
                <div className="qs-size-row">
                  <Button
                    variant="secondary"
                    aria-label="Perkecil ukuran huruf Arab"
                    disabled={prefs.arabicSize === "sm"}
                    onClick={() => updatePrefs({ arabicSize: stepArabicSize(prefs.arabicSize, -1) })}
                  >
                    A−
                  </Button>
                  <select
                    className="qs-select"
                    aria-label="Pilih ukuran Arab"
                    value={prefs.arabicSize}
                    onChange={(event) => updatePrefs({ arabicSize: event.target.value as ArabicSize })}
                  >
                    <option value="sm">Kecil</option>
                    <option value="md">Normal</option>
                    <option value="lg">Besar</option>
                    <option value="xl">Sangat besar</option>
                  </select>
                  <Button
                    variant="secondary"
                    aria-label="Perbesar ukuran huruf Arab"
                    disabled={prefs.arabicSize === "xl"}
                    onClick={() => updatePrefs({ arabicSize: stepArabicSize(prefs.arabicSize, 1) })}
                  >
                    A+
                  </Button>
                </div>
              </label>
            </div>

            <div className="qs-toggle-row">
              <label className="qs-checkbox">
                <input
                  type="checkbox"
                  checked={prefs.showLatin}
                  onChange={(event) => updatePrefs({ showLatin: event.target.checked })}
                />
                <span>Tampilkan transliterasi Latin</span>
              </label>
              <label className="qs-checkbox">
                <input
                  type="checkbox"
                  checked={prefs.showTranslation}
                  onChange={(event) => updatePrefs({ showTranslation: event.target.checked })}
                />
                <span>Tampilkan terjemahan Indonesia</span>
              </label>
              <label className="qs-checkbox">
                <input
                  type="checkbox"
                  checked={continueOnEnd}
                  onChange={(event) => setContinueOnEnd(event.target.checked)}
                />
                <span>Lanjut ke ayat berikutnya saat audio diputar</span>
              </label>
            </div>
          </div>
        </details>
      </section>

      {/* ---------- Mode: Baca ---------- */}
      {mode === "read" ? (
        <section id="reader-panel-read" role="tabpanel" aria-label="Mode Baca">
          <ol className="qs-verse-list">
            {surah.ayat.map((ayah) => {
              const active = ayah.nomorAyat === activeAyah;
              const verseKey = makeVerseKey(surah.nomor, ayah.nomorAyat);
              const isSaved = bookmarkedIds.has(verseKey);
              const hasNote = notesById.has(verseKey);
              return (
                <li
                  key={ayah.nomorAyat}
                  className="qs-verse-card"
                  data-active={active ? "true" : undefined}
                >
                  <div className="qs-verse-meta">
                    <span className="qs-verse-ref">
                      {surah.nomor}:{ayah.nomorAyat}
                      {isSaved ? " · Ditandai" : ""}
                      {hasNote ? " · Ada catatan" : ""}
                    </span>
                    <div className="qs-button-row">
                      <Button
                        variant={active && isPlaying ? "primary" : "tertiary"}
                        aria-pressed={active && isPlaying}
                        onClick={() => {
                          if (active) {
                            togglePlay();
                          } else {
                            selectAyah(ayah.nomorAyat, true);
                          }
                        }}
                      >
                        {active && isPlaying ? "Jeda" : "Putar"}
                      </Button>
                      <Button
                        variant="tertiary"
                        aria-pressed={isSaved}
                        aria-label={`${isSaved ? "Hapus bookmark" : "Tandai"} ayat ${surah.nomor}:${ayah.nomorAyat}`}
                        onClick={() => handleToggleBookmark(ayah.nomorAyat)}
                      >
                        {isSaved ? "Hapus tanda" : "Tandai"}
                      </Button>
                      <Button
                        variant="tertiary"
                        aria-label={`${hasNote ? "Edit catatan" : "Catatan"} ayat ${surah.nomor}:${ayah.nomorAyat}`}
                        onClick={() => openNoteEditor(ayah.nomorAyat)}
                      >
                        Catatan
                      </Button>
                    </div>
                  </div>
                  <p className="qs-arabic" lang="ar" dir="rtl">
                    {ayah.teksArab}
                  </p>
                  {prefs.showLatin && ayah.teksLatin ? (
                    <p className="qs-latin">{ayah.teksLatin}</p>
                  ) : null}
                  {prefs.showTranslation && ayah.teksIndonesia ? (
                    <p className="qs-translation">{ayah.teksIndonesia}</p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {/* ---------- Mode: Tonton ---------- */}
      {mode === "watch" ? (
        <section
          id="reader-panel-watch"
          role="tabpanel"
          aria-label="Mode Tonton"
          className="qs-section"
        >
          <div className="qs-watch-stage">
            <div className="qs-watch-frame">
              <ContentAvailability
                title={`Visual ilustrasi ${surah.nomor}:${activeAyah} belum dipublikasikan`}
                description="Panggung 16:9 ini disiapkan untuk video/gambar ilustrasi Qur’an Saku yang terpisah dari teks suci (tanpa teks tertanam di dalam frame, tanpa autoplay). Sementara itu Anda tetap bisa menyimak tilawah per ayat."
                action={
                  <div className="qs-button-row">
                    <Button variant="primary" onClick={togglePlay} disabled={!activeAudioUrl}>
                      {isPlaying ? "Jeda tilawah" : `Putar tilawah ${surah.nomor}:${activeAyah}`}
                    </Button>
                    <Button variant="secondary" onClick={() => handleModeChange("read")}>
                      Kembali ke Baca
                    </Button>
                  </div>
                }
              />
            </div>

            <section className="qs-subtitle-panel" aria-label="Teks ayat dan terjemahan">
              <p className="qs-verse-ref">
                {surah.namaLatin} {surah.nomor}:{activeAyah} · Qari: {selectedQariName}
              </p>
              <p className="qs-arabic" lang="ar" dir="rtl">
                {activeVerse.teksArab}
              </p>
              {activeVerse.teksIndonesia ? (
                <p className="qs-translation">{activeVerse.teksIndonesia}</p>
              ) : null}
            </section>
          </div>
        </section>
      ) : null}

      {/* ---------- Mode: Pelajari ---------- */}
      {mode === "learn" ? (
        <section
          id="reader-panel-learn"
          role="tabpanel"
          aria-label="Mode Pelajari"
          className="qs-section"
        >
          <article className="qs-verse-card" data-active="true">
            <div className="qs-verse-meta">
              <span className="qs-verse-ref">
                Ayat rujukan · {surah.namaLatin} {surah.nomor}:{activeAyah}
              </span>
              <div className="qs-button-row">
                <Button
                  variant="secondary"
                  disabled={activeAyah <= 1}
                  onClick={() => selectAyah(activeAyah - 1, false)}
                >
                  Ayat sebelumnya
                </Button>
                <Button
                  variant="secondary"
                  disabled={activeAyah >= surah.jumlahAyat}
                  onClick={() => selectAyah(activeAyah + 1, false)}
                >
                  Ayat berikutnya
                </Button>
              </div>
            </div>
            <p className="qs-arabic" lang="ar" dir="rtl">
              {activeVerse.teksArab}
            </p>
            {activeVerse.teksIndonesia ? (
              <p className="qs-translation">{activeVerse.teksIndonesia}</p>
            ) : null}
          </article>

          {tafsirLoading ? (
            <section className="qs-skeleton-list" aria-busy="true" aria-label="Memuat tafsir">
              <Skeleton height="10rem" />
            </section>
          ) : tafsirError ? (
            <EmptyState
              title="Tafsir belum dapat dimuat"
              description={tafsirError}
              action={
                <Button variant="primary" onClick={() => void loadTafsir(surah.nomor, true)}>
                  Coba lagi
                </Button>
              }
            />
          ) : activeTafsir ? (
            <article className="qs-reference-card" aria-label="Tafsir ayat">
              <p className="qs-reference-label">
                Tafsir · Sumber: Kemenag RI melalui EQuran.id API v2
              </p>
              <p className="qs-reference-body">{activeTafsir.teks}</p>
              {tafsirResult?.source === "stale-cache" ? (
                <p className="qs-meta-note">Menampilkan cache luring sementara.</p>
              ) : null}
            </article>
          ) : (
            <EmptyState
              title="Tafsir untuk ayat ini belum tersedia"
              description="Respons EQuran.id tidak menyertakan entri tafsir untuk ayat ini."
            />
          )}
        </section>
      ) : null}

      <nav className="qs-step-nav" aria-label="Navigasi antar surah">
        {surah.suratSebelumnya ? (
          <Link href={buildReaderHref({ surah: surah.suratSebelumnya.nomor })} className="qs-btn">
            ← {surah.suratSebelumnya.namaLatin}
          </Link>
        ) : (
          <span />
        )}
        {surah.suratSelanjutnya ? (
          <Link
            href={buildReaderHref({ surah: surah.suratSelanjutnya.nomor })}
            className="qs-btn qs-btn-primary"
          >
            {surah.suratSelanjutnya.namaLatin} →
          </Link>
        ) : null}
      </nav>

      <footer className="qs-attribution">
        <p>
          Sumber ayat, terjemahan, &amp; tafsir: <strong>EQuran.id API v2</strong> (merujuk Kemenag
          RI). Audio: <strong>Verse By Verse Quran</strong> via <code>cdn.equran.id</code>. Font
          Arab lokal (SIL OFL 1.1): Amiri, Scheherazade New, Noto Naskh Arabic.
        </p>
      </footer>

      <Dialog
        open={noteOpen}
        title={`Catatan ${surah.namaLatin} ${surah.nomor}:${activeAyah}`}
        onClose={() => setNoteOpen(false)}
      >
        <div className="qs-dialog-stack">
          <p className="qs-meta-note">
            Tersimpan privat di perangkat ini saja (maks. {MAX_NOTE_LENGTH} karakter) — tidak pernah
            dikirim ke server.
          </p>
          <label htmlFor="reader-note-input" className="qs-sr-only">
            Isi catatan pribadi
          </label>
          <textarea
            id="reader-note-input"
            className="qs-textarea"
            rows={5}
            maxLength={MAX_NOTE_LENGTH}
            placeholder="Tulis refleksi atau catatan pribadi…"
            value={noteDraft}
            onChange={(event) => {
              setNoteDraft(event.target.value);
              if (noteError) setNoteError("");
            }}
          />
          <p className="qs-meta-note">
            {Array.from(noteDraft).length}/{MAX_NOTE_LENGTH} karakter
          </p>
          {noteError ? (
            <p className="qs-error-note" role="alert">
              {noteError}
            </p>
          ) : null}
          <div className="qs-dialog-actions">
            {activeNote ? (
              <Button variant="destructive" onClick={handleDeleteNote}>
                Hapus catatan
              </Button>
            ) : (
              <span />
            )}
            <Button variant="primary" onClick={handleSaveNote}>
              Simpan catatan
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
