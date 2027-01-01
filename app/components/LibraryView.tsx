"use client";

import Link from "next/link";
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildReaderHref } from "../lib/equran";
import {
  type BackupPayload,
  type ConflictChoice,
  type LibraryFilter,
  type LibraryKind,
  type LibrarySort,
  type UserLibrarySnapshot,
  applyLibraryImport,
  emptyLibrarySnapshot,
  filterAndSortLibraryItems,
  loadUserLibrary,
  parseLibraryBackup,
  planLibraryImport,
  saveUserLibrary,
  serializeLibraryBackup,
  snapshotSignature,
  toUnifiedItems,
} from "../lib/user-library";
import { Button } from "./Button";
import { ContentAvailability } from "./ContentAvailability";
import { Dialog } from "./Dialog";
import { EmptyState } from "./EmptyState";

const KIND_LABELS: Record<LibraryKind, string> = {
  bookmark: "Bookmark",
  note: "Catatan pribadi",
  history: "Riwayat baca",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatWhen(at: number): string {
  const date = new Date(at);
  return Number.isFinite(date.getTime()) ? dateFormatter.format(date) : "";
}

function itemHref(item: {
  kind: LibraryKind;
  surah: number;
  ayah: number;
  mode?: "read" | "watch" | "learn";
}): string {
  const base = buildReaderHref({
    surah: item.surah,
    ayah: item.ayah,
    mode: item.kind === "history" ? item.mode : "read",
  });
  return item.kind === "note" ? `${base}&note=1` : base;
}

export function LibraryView() {
  const [snapshot, setSnapshot] = useState<UserLibrarySnapshot>(emptyLibrarySnapshot);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [order, setOrder] = useState<LibrarySort>("newest");
  const [feedback, setFeedback] = useState("");
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  // Backup import preview state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatus, setBackupStatus] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(null);
  const [previewBaseSnapshot, setPreviewBaseSnapshot] = useState<UserLibrarySnapshot>(emptyLibrarySnapshot);
  const [choices, setChoices] = useState<Map<string, ConflictChoice>>(new Map());
  const [previewWarning, setPreviewWarning] = useState("");

  const refresh = useCallback(() => {
    setSnapshot(loadUserLibrary());
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  const allItems = useMemo(() => toUnifiedItems(snapshot), [snapshot]);
  const visibleItems = useMemo(
    () => filterAndSortLibraryItems(allItems, query, filter, order),
    [allItems, query, filter, order],
  );

  const importPlan = useMemo(
    () => (pendingPayload ? planLibraryImport(previewBaseSnapshot, pendingPayload, choices) : null),
    [pendingPayload, previewBaseSnapshot, choices],
  );

  const handleExport = () => {
    const latest = loadUserLibrary();
    const json = serializeLibraryBackup(latest);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quran-saku-koleksi.json";
    link.click();
    URL.revokeObjectURL(url);
    setBackupStatus("Berkas cadangan quran-saku-koleksi.json diunduh secara lokal.");
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBackupStatus("");
    setPreviewWarning("");
    try {
      const text = await file.text();
      const parsed = parseLibraryBackup(text);
      if (!parsed.ok) {
        setBackupStatus(parsed.error);
        return;
      }
      setPreviewBaseSnapshot(loadUserLibrary());
      setPendingPayload(parsed.payload);
      setChoices(new Map());
      setPreviewOpen(true);
    } catch {
      setBackupStatus("Gagal membaca berkas cadangan.");
    }
  };

  const handleChoiceChange = (key: string, nextChoice: ConflictChoice) => {
    setChoices((prev) => {
      const updated = new Map(prev);
      updated.set(key, nextChoice);
      return updated;
    });
  };

  const handleApplyImport = () => {
    if (!pendingPayload) return;
    const latest = loadUserLibrary();
    if (snapshotSignature(latest) !== snapshotSignature(previewBaseSnapshot)) {
      setPreviewBaseSnapshot(latest);
      setChoices(new Map());
      setPreviewWarning(
        "Data lokal berubah setelah pratinjau dibuka (misalnya dari tab lain). Pilihan konflik direset — silakan periksa ulang lalu klik Gabungkan cadangan lagi.",
      );
      return;
    }
    const plan = planLibraryImport(latest, pendingPayload, choices);
    const merged = applyLibraryImport(latest, plan, choices);
    const ok = saveUserLibrary(merged);
    setSnapshot(merged);
    setPreviewOpen(false);
    setPendingPayload(null);
    setChoices(new Map());
    setPreviewWarning("");
    setBackupStatus(
      ok
        ? `Impor selesai: ${plan.counts.add} ditambah, ${plan.counts.conflict} konflik diputuskan, ${plan.counts.same} sama.`
        : "Gagal menyimpan hasil impor ke penyimpanan browser.",
    );
  };

  const handleClearHistory = () => {
    const latest = loadUserLibrary();
    const next = { ...latest, history: [] };
    const ok = saveUserLibrary(next);
    setSnapshot(next);
    setClearConfirmOpen(false);
    setFeedback(
      ok
        ? "Riwayat baca dihapus. Bookmark dan catatan pribadi tetap utuh."
        : "Penyimpanan lokal diblokir; riwayat gagal dihapus.",
    );
  };

  const isFiltering = query.trim().length > 0 || filter !== "all" || order !== "newest";
  const conflictRows = importPlan
    ? [
        ...importPlan.bookmarks.filter((r) => r.status === "conflict"),
        ...importPlan.notes.filter((r) => r.status === "conflict"),
        ...importPlan.history.filter((r) => r.status === "conflict"),
      ]
    : [];

  return (
    <div className="qs-page">
      <header className="qs-page-header">
        <p className="qs-page-eyebrow">Koleksi</p>
        <h1 className="qs-page-title">Ruang pribadi lokal</h1>
        <p className="qs-page-lead">
          Bookmark, catatan pribadi, dan riwayat baca disimpan langsung di perangkat ini tanpa akun
          wajib dan tidak pernah dikirim ke server.
        </p>
      </header>

      <section className="qs-section" aria-label="Ringkasan jumlah koleksi">
        <ul className="qs-stats-row">
          <li className="qs-stat-item">
            <span className="qs-stat-value">{snapshot.bookmarks.length}</span>
            <span className="qs-stat-label">Bookmark</span>
          </li>
          <li className="qs-stat-item">
            <span className="qs-stat-value">{snapshot.notes.length}</span>
            <span className="qs-stat-label">Catatan</span>
          </li>
          <li className="qs-stat-item">
            <span className="qs-stat-value">{snapshot.history.length}</span>
            <span className="qs-stat-label">Riwayat (maks. 30)</span>
          </li>
        </ul>
      </section>

      <details className="qs-details">
        <summary>Cadangan data JSON (Ekspor / Impor)</summary>
        <div className="qs-details-body">
          <p className="qs-meta-note">
            Ekspor seluruh bookmark, catatan pribadi, dan riwayat baca Anda ke berkas JSON lokal,
            atau gabungkan kembali dengan pratinjau konflik per item.
          </p>
          <div className="qs-button-row">
            <Button variant="secondary" onClick={handleExport}>
              Ekspor JSON
            </Button>
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
              Impor JSON
            </Button>
            {snapshot.history.length > 0 ? (
              <Button variant="destructive" onClick={() => setClearConfirmOpen(true)}>
                Hapus riwayat
              </Button>
            ) : null}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Pilih berkas cadangan JSON"
            className="qs-sr-only"
            onChange={(event) => void handleFileChange(event)}
          />
          {backupStatus ? (
            <p className="qs-meta-note" role="status">
              {backupStatus}
            </p>
          ) : null}
        </div>
      </details>

      {feedback ? (
        <p className="qs-meta-note" role="status">
          {feedback}
        </p>
      ) : null}

      <section className="qs-section" aria-label="Pencarian dan filter koleksi">
        <search className="qs-filter-grid" aria-label="Cari di koleksi">
          <label className="qs-field qs-filter-query">
            <span>Cari</span>
            <input
              type="search"
              className="qs-input"
              placeholder="Contoh: 2:255, Al-Anbiya, atau isi catatan…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="qs-field">
            <span>Koleksi</span>
            <select
              className="qs-select"
              value={filter}
              onChange={(event) => setFilter(event.target.value as LibraryFilter)}
            >
              <option value="all">Semua</option>
              <option value="bookmark">Bookmark</option>
              <option value="note">Catatan pribadi</option>
              <option value="history">Riwayat baca</option>
            </select>
          </label>
          <label className="qs-field">
            <span>Urutkan</span>
            <select
              className="qs-select"
              value={order}
              onChange={(event) => setOrder(event.target.value as LibrarySort)}
            >
              <option value="newest">Terbaru</option>
              <option value="surah">Urutan surah</option>
            </select>
          </label>
        </search>
        {isFiltering ? (
          <div>
            <Button
              variant="tertiary"
              onClick={() => {
                setQuery("");
                setFilter("all");
                setOrder("newest");
              }}
            >
              Reset filter
            </Button>
          </div>
        ) : null}
      </section>

      {allItems.length === 0 ? (
        <EmptyState
          title="Koleksi Anda masih kosong"
          description="Buka Al-Qur’an untuk menandai ayat, menulis catatan pribadi, atau mulai membaca."
          action={
            <Link href="/quran" className="qs-btn qs-btn-primary">
              Buka Al-Qur’an
            </Link>
          }
        />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title="Tidak ada hasil"
          description="Tidak ada item koleksi yang cocok dengan pencarian atau filter ini."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
            >
              Reset filter
            </Button>
          }
        />
      ) : (
        <ul className="qs-list" aria-label="Daftar item koleksi">
          {visibleItems.map((item) => (
            <li key={item.key}>
              <Link href={itemHref(item)} className="qs-link-row">
                <span className="qs-link-row-text">
                  <span className="qs-status-label">{KIND_LABELS[item.kind]}</span>
                  <span className="qs-link-row-title">
                    {item.surahName} {item.id}
                  </span>
                  {item.text ? (
                    <span className="qs-link-row-desc">
                      {Array.from(item.text).length > 140
                        ? `${Array.from(item.text).slice(0, 140).join("")}…`
                        : item.text}
                    </span>
                  ) : null}
                  <span className="qs-meta-note">{formatWhen(item.at)}</span>
                </span>
                <span className="qs-link-row-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ContentAvailability
        title="Cache luring per surah (otomatis & sopan)"
        description="Surah dan tafsir yang pernah Anda buka di-cache sementara di IndexedDB browser dari EQuran.id API v2 agar tetap dapat dibaca ulang saat luring."
      />

      <Dialog
        open={clearConfirmOpen}
        title="Hapus riwayat baca?"
        onClose={() => setClearConfirmOpen(false)}
      >
        <div className="qs-dialog-stack">
          <p className="qs-meta-note">
            Tindakan ini hanya menghapus daftar riwayat baca lokal. Bookmark dan catatan pribadi
            Anda tetap aman dan tidak tersentuh.
          </p>
          <div className="qs-dialog-actions">
            <Button variant="secondary" onClick={() => setClearConfirmOpen(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={handleClearHistory}>
              Ya, hapus riwayat
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={previewOpen}
        title="Pratinjau impor cadangan"
        onClose={() => {
          setPreviewOpen(false);
          setPreviewWarning("");
        }}
      >
        {importPlan ? (
          <div className="qs-dialog-stack">
            <p className="qs-meta-note">
              {importPlan.counts.add} baru · {importPlan.counts.same} sama ·{" "}
              {importPlan.counts.conflict} konflik
              {importPlan.counts.excludedHistory > 0
                ? ` · ${importPlan.counts.excludedHistory} riwayat di luar batas 30`
                : ""}
            </p>
            {previewWarning ? (
              <p className="qs-error-note" role="alert">
                {previewWarning}
              </p>
            ) : null}
            {conflictRows.length > 0 ? (
              <ul className="qs-list">
                {conflictRows.map((row) => (
                  <li key={row.key} className="qs-list-row">
                    <h3>
                      {KIND_LABELS[row.kind]} · {row.id}
                    </h3>
                    <label className="qs-field">
                      <span>Keputusan konflik</span>
                      <select
                        className="qs-select"
                        value={choices.get(row.key) ?? "local"}
                        onChange={(event) =>
                          handleChoiceChange(row.key, event.target.value as ConflictChoice)
                        }
                      >
                        <option value="local">Pertahankan lokal</option>
                        <option value="backup">Gunakan cadangan</option>
                      </select>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="qs-meta-note">Tidak ada konflik dengan data lokal saat ini.</p>
            )}
            <div className="qs-dialog-actions">
              <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" onClick={handleApplyImport}>
                Gabungkan cadangan
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
