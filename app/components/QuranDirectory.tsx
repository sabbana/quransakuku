"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  type SurahSummary,
  buildReaderHref,
  filterSurahs,
  parseVerseJump,
} from "../lib/equran";
import { type FetchResult, getSurahList } from "../lib/equran-cache";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./Skeleton";

export function QuranDirectory() {
  const router = useRouter();
  const [result, setResult] = useState<FetchResult<SurahSummary[]> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [jumpInput, setJumpInput] = useState("");
  const [jumpError, setJumpError] = useState("");

  const handleJump = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseVerseJump(jumpInput, result?.data);
    if (!parsed.ok) {
      setJumpError(parsed.error);
      return;
    }
    setJumpError("");
    router.push(buildReaderHref({ surah: parsed.surah, ayah: parsed.ayah }));
  };

  const load = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const next = await getSurahList(forceRefresh);
      setResult(next);
    } catch {
      setError(
        "Daftar surah belum dapat dimuat dari EQuran.id. Periksa koneksi internet Anda lalu coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const filtered = useMemo(
    () => (result ? filterSurahs(result.data, query) : []),
    [result, query],
  );

  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Al-Qur’an</p>
        <h1 className="qs-page-title">Daftar 114 Surah</h1>
        <p className="qs-page-lead">
          Teks Arab, terjemahan Indonesia, tafsir, dan audio per ayat dimuat dari EQuran.id API v2
          dan di-cache sopan di perangkat ini.
        </p>
      </header>

      <form className="qs-jump-form" onSubmit={handleJump} noValidate>
        <label htmlFor="verse-jump-input" className="qs-field">
          <span>Lompat cepat ke ayat (surah:ayat)</span>
        </label>
        <div className="qs-search-row">
          <input
            id="verse-jump-input"
            type="text"
            inputMode="text"
            className="qs-input"
            placeholder="Contoh: 2:255, 55:19, 67:3, atau 36"
            value={jumpInput}
            onChange={(event) => {
              setJumpInput(event.target.value);
              if (jumpError) setJumpError("");
            }}
          />
          <Button type="submit" variant="primary">
            Lompat
          </Button>
        </div>
        {jumpError ? (
          <p className="qs-error-note" role="alert">
            {jumpError}
          </p>
        ) : null}
      </form>

      <search className="qs-search-row" aria-label="Cari surah">
        <label htmlFor="surah-filter" className="qs-sr-only">
          Cari nama surah, arti, atau nomor
        </label>
        <input
          id="surah-filter"
          type="search"
          className="qs-input"
          placeholder="Cari nama, arti, atau nomor (mis. 36, Kahf, Yasin)…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={!result}
        />
        {query ? (
          <Button variant="secondary" onClick={() => setQuery("")}>
            Reset
          </Button>
        ) : null}
      </search>

      {result && result.source !== "network" ? (
        <div className="qs-inline-bar" role="status">
          <span className="qs-meta-note">
            {result.source === "stale-cache"
              ? "Menampilkan salinan luring sementara (EQuran.id sedang tidak terjangkau)."
              : "Dimuat dari cache lokal browser."}
          </span>
          <Button variant="tertiary" onClick={() => void load(true)}>
            Muat ulang
          </Button>
        </div>
      ) : null}

      {loading && !result ? (
        <section className="qs-skeleton-list" aria-busy="true" aria-label="Memuat daftar surah">
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
        </section>
      ) : error && !result ? (
        <EmptyState
          title="Gagal memuat daftar surah"
          description={error}
          action={
            <Button variant="primary" onClick={() => void load(true)}>
              Coba lagi
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Surah tidak ditemukan"
          description="Tidak ada surah yang cocok dengan kata kunci tersebut."
          action={
            <Button variant="secondary" onClick={() => setQuery("")}>
              Tampilkan semua surah
            </Button>
          }
        />
      ) : (
        <ul className="qs-list" aria-label="Daftar surah Al-Qur’an">
          {filtered.map((surah) => (
            <li key={surah.nomor}>
              <Link href={buildReaderHref({ surah: surah.nomor })} className="qs-surah-row">
                <span className="qs-surah-num">{surah.nomor}</span>
                <span className="qs-surah-latin">
                  <span className="qs-link-row-title">{surah.namaLatin}</span>
                  <span className="qs-link-row-desc">
                    {surah.arti} · {surah.jumlahAyat} ayat
                    {surah.tempatTurun ? ` · ${surah.tempatTurun}` : ""}
                  </span>
                </span>
                <span className="qs-surah-ar" lang="ar" dir="rtl">
                  {surah.nama}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="qs-attribution">
        Sumber data: <strong>EQuran.id API v2</strong> (teks &amp; terjemahan merujuk Kemenag RI;
        audio merujuk Verse By Verse Quran). Konten pihak ketiga terpisah dari lisensi kode GNU
        AGPL-3.0.
      </p>
    </div>
  );
}
