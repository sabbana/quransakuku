import { buildArabicSearchIndex, searchArabicVerses } from "./arabic-search.mts";
import { setupAudioPanel } from "./audio-panel.mts";
import {
  type Entry,
  type LocalPack,
  type Mode,
  type NavigationIndex,
  buildNavigationIndex,
  lastReadStorageKey,
  parseLastRead,
  parseReaderLink,
  parseVerseJump,
  searchSurahs,
  splitBasmalaForDisplay,
  stepPage,
  stepVerse,
} from "./navigation.mts";
import {
  type ArabicFont,
  type ArabicSize,
  type ColorModePref,
  type ReaderTheme,
  applyReaderPrefs,
  arabicSizes,
  colorModeLabel,
  cycleColorMode,
  readReaderPrefs,
  saveReaderPrefs,
  stepArabicSize,
  themeLabel,
} from "./preferences.mts";
import {
  NoteConflictError,
  type PackManifest,
  clearHistory,
  downloadAndSavePack,
  isBookmarked,
  listBookmarkedIds,
  maxNoteLength,
  readHistory,
  readNote,
  readSavedPack,
  recordHistory,
  toggleBookmark,
  validateNoteText,
  writeNote,
} from "./storage.mts";

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

const statusEl = document.getElementById("status");
const offlineStatusEl = document.getElementById("offline-status");
const downloadOfflineBtn = document.querySelector<HTMLButtonElement>("#download-offline");
const controlsEl = document.getElementById("controls");
const contentEl = document.getElementById("reader-content");
const attributionEl = document.getElementById("attribution");
const attributionSummaryEl = document.getElementById("attribution-summary");
const attributionFullEl = document.getElementById("attribution-full");
const surahSelect = document.querySelector<HTMLSelectElement>("#surah-select");
const juzSelect = document.querySelector<HTMLSelectElement>("#juz-select");
const pageSelect = document.querySelector<HTMLSelectElement>("#page-select");
const modePageBtn = document.querySelector<HTMLButtonElement>("#mode-page");
const modeVerseBtn = document.querySelector<HTMLButtonElement>("#mode-verse");
const activeMetaEl = document.getElementById("active-meta");
const verseListEl = document.querySelector<HTMLOListElement>("#verse-list");
const prevBtn = document.querySelector<HTMLButtonElement>("#prev-btn");
const nextBtn = document.querySelector<HTMLButtonElement>("#next-btn");
const quickPrevBtn = document.querySelector<HTMLButtonElement>("#quick-prev");
const quickNextBtn = document.querySelector<HTMLButtonElement>("#quick-next");
const fontDecBtn = document.querySelector<HTMLButtonElement>("#font-dec");
const fontIncBtn = document.querySelector<HTMLButtonElement>("#font-inc");
const themeCycleBtn = document.querySelector<HTMLButtonElement>("#theme-cycle");
const openSearchBtn = document.querySelector<HTMLButtonElement>("#open-search");
const searchDialog = document.querySelector<HTMLDialogElement>("#search-dialog");
const closeSearchBtn = document.querySelector<HTMLButtonElement>("#close-search");
const searchInput = document.querySelector<HTMLInputElement>("#surah-search-input");
const searchStatusEl = document.getElementById("search-status");
const searchResultsEl = document.querySelector<HTMLUListElement>("#search-results");
const openVerseSearchBtn = document.querySelector<HTMLButtonElement>("#open-verse-search");
const verseSearchDialog = document.querySelector<HTMLDialogElement>("#verse-search-dialog");
const closeVerseSearchBtn = document.querySelector<HTMLButtonElement>("#close-verse-search");
const verseSearchInput = document.querySelector<HTMLInputElement>("#verse-search-input");
const verseSearchIgnoreHarakat = document.querySelector<HTMLInputElement>("#verse-search-ignore-harakat");
const verseSearchStatusEl = document.getElementById("verse-search-status");
const verseSearchResultsEl = document.querySelector<HTMLUListElement>("#verse-search-results");

const toggleBookmarkBtn = document.querySelector<HTMLButtonElement>("#toggle-bookmark");
const openBookmarksBtn = document.querySelector<HTMLButtonElement>("#open-bookmarks");
const bookmarkDialog = document.querySelector<HTMLDialogElement>("#bookmark-dialog");
const closeBookmarksBtn = document.querySelector<HTMLButtonElement>("#close-bookmarks");
const bookmarkStatusEl = document.getElementById("bookmark-status");
const bookmarkResultsEl = document.querySelector<HTMLUListElement>("#bookmark-results");

const openNoteBtn = document.querySelector<HTMLButtonElement>("#open-note");
const noteDialog = document.querySelector<HTMLDialogElement>("#note-dialog");
const closeNoteBtn = document.querySelector<HTMLButtonElement>("#close-note");
const noteEntryRefEl = document.getElementById("note-entry-ref");
const noteInput = document.querySelector<HTMLTextAreaElement>("#note-input");
const noteStatusEl = document.getElementById("note-status");
const saveNoteBtn = document.querySelector<HTMLButtonElement>("#save-note");
const deleteNoteBtn = document.querySelector<HTMLButtonElement>("#delete-note");

const openHistoryBtn = document.querySelector<HTMLButtonElement>("#open-history");
const historyDialog = document.querySelector<HTMLDialogElement>("#history-dialog");
const closeHistoryBtn = document.querySelector<HTMLButtonElement>("#close-history");
const historyStatusEl = document.getElementById("history-status");
const historyResultsEl = document.querySelector<HTMLUListElement>("#history-results");
const clearHistoryBtn = document.querySelector<HTMLButtonElement>("#clear-history");
const libraryFeedbackEl = document.getElementById("library-feedback");
const jumpForm = document.querySelector<HTMLFormElement>("#jump-form");
const jumpInput = document.querySelector<HTMLInputElement>("#jump-input");
const jumpStatusEl = document.getElementById("jump-status");
const arabicFontSelect = document.querySelector<HTMLSelectElement>("#arabic-font-select");
const arabicSizeSelect = document.querySelector<HTMLSelectElement>("#arabic-size-select");
const themeSelect = document.querySelector<HTMLSelectElement>("#theme-select");
const colorModeSelect = document.querySelector<HTMLSelectElement>("#color-mode-select");

let readerPrefs = readReaderPrefs();
const syncPrefsUi = () => {
  applyReaderPrefs(readerPrefs);
  if (arabicFontSelect) arabicFontSelect.value = readerPrefs.arabicFont;
  if (arabicSizeSelect) arabicSizeSelect.value = readerPrefs.arabicSize;
  if (themeSelect) themeSelect.value = readerPrefs.theme;
  if (colorModeSelect) colorModeSelect.value = readerPrefs.colorMode;
  if (fontDecBtn) fontDecBtn.disabled = readerPrefs.arabicSize === arabicSizes[0];
  if (fontIncBtn) fontIncBtn.disabled = readerPrefs.arabicSize === arabicSizes[arabicSizes.length - 1];
  if (themeCycleBtn) {
    const modeText = colorModeLabel(readerPrefs.colorMode);
    const paletteText = themeLabel(readerPrefs.theme);
    themeCycleBtn.textContent = modeText;
    themeCycleBtn.setAttribute(
      "aria-label",
      `Tema ${paletteText}, mode ${modeText}. Klik untuk mengganti mode warna.`,
    );
  }
};
syncPrefsUi();
if (typeof window.matchMedia === "function") {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (readerPrefs.colorMode === "system") syncPrefsUi();
  });
}
arabicFontSelect?.addEventListener("change", () => {
  readerPrefs = { ...readerPrefs, arabicFont: arabicFontSelect.value as ArabicFont };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
arabicSizeSelect?.addEventListener("change", () => {
  readerPrefs = { ...readerPrefs, arabicSize: arabicSizeSelect.value as ArabicSize };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
themeSelect?.addEventListener("change", () => {
  readerPrefs = { ...readerPrefs, theme: themeSelect.value as ReaderTheme };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
colorModeSelect?.addEventListener("change", () => {
  readerPrefs = { ...readerPrefs, colorMode: colorModeSelect.value as ColorModePref };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
fontDecBtn?.addEventListener("click", () => {
  readerPrefs = { ...readerPrefs, arabicSize: stepArabicSize(readerPrefs.arabicSize, -1) };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
fontIncBtn?.addEventListener("click", () => {
  readerPrefs = { ...readerPrefs, arabicSize: stepArabicSize(readerPrefs.arabicSize, 1) };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});
themeCycleBtn?.addEventListener("click", () => {
  readerPrefs = { ...readerPrefs, colorMode: cycleColorMode(readerPrefs.colorMode) };
  syncPrefsUi();
  saveReaderPrefs(readerPrefs);
});

function saveLastRead(edition: string, id: string, mode: Mode) {
  try {
    localStorage.setItem(lastReadStorageKey(edition), JSON.stringify({ id, mode }));
  } catch {
    // Reading must remain usable even if browser storage is blocked.
  }
}

function readLastRead(nav: NavigationIndex) {
  try {
    return parseLastRead(localStorage.getItem(lastReadStorageKey(nav.edition)), nav);
  } catch {
    return null;
  }
}

function showFeedback(message: string, isError = false) {
  if (!libraryFeedbackEl) return;
  libraryFeedbackEl.textContent = message;
  libraryFeedbackEl.dataset.state = isError ? "error" : "";
}

function formatDate(timestamp: number | undefined): string {
  if (timestamp === undefined) return "";
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? dateFormat.format(date) : "";
}

function entryLabel(nav: NavigationIndex, entry: Entry): string {
  const info = nav.surasByNumber.get(entry.surah);
  return `${info ? info.tname : `Surah ${entry.surah}`} ${entry.surah}:${entry.ayah}`;
}

function renderSurahBanner(nav: NavigationIndex, surahNumber: number): HTMLLIElement {
  const info = nav.surasByNumber.get(surahNumber);
  const banner = document.createElement("li");
  banner.className = "surah-banner";
  const ar = document.createElement("p");
  ar.className = "surah-banner-ar";
  ar.lang = "ar";
  ar.dir = "rtl";
  ar.textContent = info?.name ?? `Surah ${surahNumber}`;
  const meta = document.createElement("p");
  meta.className = "surah-banner-meta";
  meta.textContent = info
    ? `${info.index}. ${info.tname} (${info.ename}) · ${info.ayas} ayat · ${info.type}`
    : `Surah ${surahNumber}`;
  banner.append(ar, meta);
  return banner;
}

function renderSurahBasmala(basmala: string): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "surah-basmala-row";
  const text = document.createElement("p");
  text.className = "surah-basmala";
  text.lang = "ar";
  text.dir = "rtl";
  text.textContent = basmala;
  item.append(text);
  return item;
}

function renderVerseCard(
  nav: NavigationIndex,
  entry: Entry,
  displayText: string,
  isActive: boolean,
  onSelect: (chosen: Entry) => void,
): HTMLLIElement {
  const card = document.createElement("li");
  card.className = "verse-card";
  card.dataset.active = isActive ? "true" : "false";
  card.tabIndex = 0;

  const meta = document.createElement("div");
  meta.className = "verse-meta";
  const ref = document.createElement("span");
  ref.textContent = entryLabel(nav, entry);
  const loc = document.createElement("span");
  loc.textContent = `Hal. ${entry.page} · Juz ${entry.juz}`;
  meta.append(ref, loc);

  const arabic = document.createElement("p");
  arabic.className = "arabic-text";
  arabic.lang = "ar";
  arabic.dir = "rtl";
  arabic.textContent = displayText;

  card.append(meta, arabic);
  card.onclick = () => onSelect(entry);
  card.onkeydown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(entry);
    }
  };
  return card;
}

async function setupOfflinePack(statusNode: HTMLElement, button: HTMLButtonElement): Promise<LocalPack> {
  let saved: { pack: LocalPack; manifest: PackManifest } | undefined = await readSavedPack().catch(() => undefined);
  let workerReady = false;
  let workerFailed = false;
  let downloading = false;
  let downloadFailed = false;
  let serverUnavailable = false;

  const renderOffline = () => {
    const version = saved
      ? `Paket lokal ${saved.manifest.edition} tersimpan (${(saved.manifest.bytes / 1024 / 1024).toFixed(2)} MB).`
      : "Paket belum diunduh.";
    const connection = !navigator.onLine ? "Luring."
      : serverUnavailable ? "Server lokal tidak terjangkau." : "Daring.";
    if (downloading) {
      statusNode.textContent = "Mengunduh dan memverifikasi SHA-256 paket Tanzil…";
    } else if (downloadFailed) {
      statusNode.textContent = `${connection} Unduhan gagal. ${version}`;
    } else if (workerFailed) {
      statusNode.textContent = `Akses luring tidak tersedia di browser ini. ${version}`;
    } else if (!workerReady) {
      statusNode.textContent = `${connection} Menyiapkan akses luring…`;
    } else {
      statusNode.textContent = `${connection} ${version}`;
    }
    statusNode.dataset.state = downloadFailed || workerFailed ? "error" : "";
    button.disabled = !workerReady || downloading || !navigator.onLine;
    button.textContent = saved ? "Perbarui paket luring" : "Unduh untuk luring";
  };

  const checkController = () => {
    workerReady = Boolean(navigator.serviceWorker.controller);
    if (workerReady) workerFailed = false;
    renderOffline();
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", checkController);
    checkController();
    navigator.serviceWorker.register("/local-reader-sw.js").then((registration) => {
      const installer = registration.installing;
      const checkState = () => {
        if (installer?.state === "redundant" && !navigator.serviceWorker.controller) {
          workerFailed = true;
          renderOffline();
        }
      };
      installer?.addEventListener("statechange", checkState);
      checkState();
    }).catch(() => {
      if (!workerReady) workerFailed = true;
      renderOffline();
    });
  } else {
    workerFailed = true;
  }

  window.addEventListener("online", () => {
    serverUnavailable = false;
    renderOffline();
  });
  window.addEventListener("offline", renderOffline);

  button.onclick = async () => {
    downloading = true;
    downloadFailed = false;
    renderOffline();
    try {
      saved = await downloadAndSavePack("/corpus-pack.json", "/corpus-pack-manifest.json");
      serverUnavailable = false;
    } catch (error) {
      if (error instanceof TypeError) serverUnavailable = true;
      downloadFailed = true;
    } finally {
      downloading = false;
      renderOffline();
    }
  };
  renderOffline();

  if (saved && !navigator.onLine) return saved.pack;
  try {
    const response = await fetch("/corpus-pack.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as LocalPack;
  } catch (error) {
    if (error instanceof TypeError) {
      serverUnavailable = true;
      renderOffline();
    }
    if (saved) return saved.pack;
    throw error;
  }
}

if (
  statusEl && offlineStatusEl && downloadOfflineBtn && controlsEl && contentEl &&
  attributionEl && attributionSummaryEl && attributionFullEl && surahSelect &&
  juzSelect && pageSelect && modePageBtn && modeVerseBtn && activeMetaEl &&
  verseListEl && prevBtn && nextBtn && openSearchBtn && searchDialog &&
  closeSearchBtn && searchInput && searchStatusEl && searchResultsEl &&
  toggleBookmarkBtn && openBookmarksBtn && bookmarkDialog && closeBookmarksBtn &&
  bookmarkStatusEl && bookmarkResultsEl && openNoteBtn && noteDialog &&
  closeNoteBtn && noteEntryRefEl && noteInput && noteStatusEl && saveNoteBtn &&
  deleteNoteBtn && openHistoryBtn && historyDialog && closeHistoryBtn &&
  historyStatusEl && historyResultsEl && clearHistoryBtn
) {
  try {
    const pack = await setupOfflinePack(offlineStatusEl, downloadOfflineBtn);
    const nav = buildNavigationIndex(pack);
    const allIds = nav.entries.map((entry) => entry.id);

    for (const sura of nav.suras) {
      surahSelect.add(new Option(`${sura.index}. ${sura.tname} — ${sura.name}`, String(sura.index)));
    }
    for (let juz = 1; juz <= nav.juzCount; juz++) {
      const start = nav.juzStarts.get(juz);
      juzSelect.add(new Option(start ? `Juz ${juz} (${start.surah}:${start.ayah})` : `Juz ${juz}`, String(juz)));
    }
    for (let page = 1; page <= nav.pageCount; page++) {
      pageSelect.add(new Option(`Halaman ${page}`, String(page)));
    }

    attributionSummaryEl.replaceChildren();
    const prefix = document.createTextNode(
      `Sumber: ${pack.attribution.source} (${pack.edition} & ${pack.metadataEdition}) · Lisensi: ${pack.attribution.license}. ` +
      "Teks Al-Qur’an disajikan utuh tanpa perubahan. ",
    );
    const link = document.createElement("a");
    link.href = pack.attribution.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = pack.attribution.url;
    attributionSummaryEl.append(prefix, link);
    attributionFullEl.textContent = `${pack.attribution.textCopyright}\n\n${pack.attribution.metadataNotice}`;

    const linked = parseReaderLink(window.location.hash, nav);
    const restored = readLastRead(nav);
    let activeEntry = linked?.entry ?? (restored && nav.byId.get(restored.id)) ?? nav.entries[0];
    let mode: Mode = linked?.mode ?? restored?.mode ?? "page";

    const updateBookmarkButton = () => {
      try {
        const saved = isBookmarked(activeEntry.id, localStorage);
        toggleBookmarkBtn.setAttribute("aria-pressed", saved ? "true" : "false");
        toggleBookmarkBtn.textContent = saved ? "Hapus bookmark" : "Tandai ayat";
      } catch {
        toggleBookmarkBtn.disabled = true;
      }
    };

    const recordVisitSafely = (entry: Entry, visitMode: Mode) => {
      recordHistory(nav.edition, entry.id, visitMode).catch(() => {
        showFeedback("Riwayat tidak dapat disimpan. Bacaan tetap dapat dilanjutkan.", true);
      });
    };

    let syncAudio: ((entry: Entry) => void) | undefined;

    const updateView = (scrollToActive = false) => {
      surahSelect.value = String(activeEntry.surah);
      juzSelect.value = String(activeEntry.juz);
      pageSelect.value = String(activeEntry.page);
      modePageBtn.setAttribute("aria-pressed", mode === "page" ? "true" : "false");
      modeVerseBtn.setAttribute("aria-pressed", mode === "verse" ? "true" : "false");
      updateBookmarkButton();
      syncAudio?.(activeEntry);

      activeMetaEl.textContent = `${activeEntry.surah}:${activeEntry.ayah} · Hal. ${activeEntry.page} · Juz ${activeEntry.juz}`;

      const canonicalBasmala = nav.entries[0]?.text ?? "";
      const items = mode === "page" ? (nav.byPage.get(activeEntry.page) ?? [activeEntry]) : [activeEntry];
      const nodes: HTMLLIElement[] = [];
      let lastBannerSurah = 0;
      for (const item of items) {
        if ((mode === "verse" || item.ayah === 1) && item.surah !== lastBannerSurah) {
          nodes.push(renderSurahBanner(nav, item.surah));
          lastBannerSurah = item.surah;
        }
        const parts = splitBasmalaForDisplay(item, canonicalBasmala);
        if (parts.basmala !== null) {
          nodes.push(renderSurahBasmala(parts.basmala));
        }
        nodes.push(renderVerseCard(nav, item, parts.verse, item.id === activeEntry.id, (chosen) => {
          activeEntry = chosen;
          showFeedback("");
          recordVisitSafely(chosen, mode);
          updateView();
        }));
      }
      verseListEl.replaceChildren(...nodes);

      const atStart = mode === "page" ? activeEntry.page <= 1 : activeEntry.index <= 0;
      const atEnd = mode === "page"
        ? activeEntry.page >= nav.pageCount
        : activeEntry.index >= nav.entries.length - 1;
      prevBtn.disabled = atStart;
      nextBtn.disabled = atEnd;
      if (quickPrevBtn) quickPrevBtn.disabled = atStart;
      if (quickNextBtn) quickNextBtn.disabled = atEnd;

      if (scrollToActive) {
        const activeCard = verseListEl.querySelector<HTMLElement>('[data-active="true"]');
        activeCard?.scrollIntoView({ block: "nearest" });
      }
      saveLastRead(nav.edition, activeEntry.id, mode);
    };

    const goTo = (entry: Entry | undefined, nextMode: Mode = mode, scroll = true) => {
      if (!entry) return;
      activeEntry = entry;
      mode = nextMode;
      showFeedback("");
      recordVisitSafely(entry, mode);
      updateView(scroll);
    };

    surahSelect.onchange = () => goTo(nav.surahStarts.get(Number(surahSelect.value)));
    juzSelect.onchange = () => goTo(nav.juzStarts.get(Number(juzSelect.value)));
    pageSelect.onchange = () => goTo(nav.byPage.get(Number(pageSelect.value))?.[0]);
    if (jumpForm && jumpInput && jumpStatusEl) {
      jumpForm.onsubmit = (event) => {
        event.preventDefault();
        const result = parseVerseJump(jumpInput.value, nav);
        if (!result.ok) {
          jumpStatusEl.dataset.state = "error";
          jumpStatusEl.textContent = result.error;
          return;
        }
        jumpStatusEl.dataset.state = "";
        jumpStatusEl.textContent = `Berpindah ke ${entryLabel(nav, result.entry)} · Hal. ${result.entry.page} · Juz ${result.entry.juz}.`;
        goTo(result.entry);
      };
      jumpInput.oninput = () => {
        if (jumpStatusEl.textContent) jumpStatusEl.textContent = "";
      };
    }
    modePageBtn.onclick = () => {
      mode = "page";
      updateView(true);
    };
    modeVerseBtn.onclick = () => {
      mode = "verse";
      updateView(true);
    };
    const stepBackward = () => goTo(mode === "page" ? stepPage(nav, activeEntry, -1) : stepVerse(nav, activeEntry, -1));
    const stepForward = () => goTo(mode === "page" ? stepPage(nav, activeEntry, 1) : stepVerse(nav, activeEntry, 1));
    prevBtn.onclick = stepBackward;
    nextBtn.onclick = stepForward;
    if (quickPrevBtn) quickPrevBtn.onclick = stepBackward;
    if (quickNextBtn) quickNextBtn.onclick = stepForward;

    const renderSearch = () => {
      const matches = searchSurahs(nav.suras, searchInput.value);
      searchStatusEl.textContent = matches.length
        ? `${matches.length} surah ditemukan`
        : "Tidak ada surah yang cocok.";
      searchResultsEl.replaceChildren(
        ...matches.map((sura) => {
          const item = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          const latin = document.createElement("span");
          latin.textContent = `${sura.index}. ${sura.tname} (${sura.ename})`;
          const ar = document.createElement("span");
          ar.className = "search-result-ar";
          ar.lang = "ar";
          ar.dir = "rtl";
          ar.textContent = sura.name;
          btn.append(latin, ar);
          btn.onclick = () => {
            goTo(nav.surahStarts.get(sura.index));
            searchDialog.close();
            openSearchBtn.focus();
          };
          item.append(btn);
          return item;
        }),
      );
    };

    openSearchBtn.onclick = () => {
      renderSearch();
      searchDialog.showModal();
      searchInput.focus();
    };
    closeSearchBtn.onclick = () => {
      searchDialog.close();
      openSearchBtn.focus();
    };
    searchInput.oninput = renderSearch;

    if (
      openVerseSearchBtn && verseSearchDialog && closeVerseSearchBtn &&
      verseSearchInput && verseSearchIgnoreHarakat && verseSearchStatusEl &&
      verseSearchResultsEl
    ) {
      let arabicSearchIndex: ReturnType<typeof buildArabicSearchIndex> | undefined;
      const runVerseSearch = () => {
        if (!arabicSearchIndex) arabicSearchIndex = buildArabicSearchIndex(nav.entries);
        const rawQuery = verseSearchInput.value;
        if (!rawQuery.trim()) {
          verseSearchStatusEl.textContent = "Ketik kata atau frasa Arab untuk mencari.";
          verseSearchResultsEl.replaceChildren();
          return;
        }
        const { matches, total, truncated } = searchArabicVerses(arabicSearchIndex, rawQuery, {
          ignoreHarakat: verseSearchIgnoreHarakat.checked,
          limit: 50,
        });
        verseSearchStatusEl.textContent = total === 0
          ? "Tidak ada ayat yang cocok."
          : truncated
            ? `Menampilkan ${matches.length} dari ${total} ayat yang cocok. Perjelas kata kunci untuk mempersempit hasil.`
            : `${total} ayat ditemukan.`;
        verseSearchResultsEl.replaceChildren(
          ...matches.map((entry) => {
            const li = document.createElement("li");
            const btn = document.createElement("button");
            btn.type = "button";
            const meta = document.createElement("span");
            meta.className = "search-result-meta";
            meta.textContent = `${entryLabel(nav, entry)} · Hal. ${entry.page} · Juz ${entry.juz}`;
            const ar = document.createElement("span");
            ar.className = "verse-search-snippet";
            ar.lang = "ar";
            ar.dir = "rtl";
            ar.textContent = entry.text;
            btn.append(meta, ar);
            btn.onclick = () => {
              goTo(entry);
              verseSearchDialog.close();
              openVerseSearchBtn.focus();
            };
            li.append(btn);
            return li;
          }),
        );
      };
      openVerseSearchBtn.onclick = () => {
        runVerseSearch();
        verseSearchDialog.showModal();
        verseSearchInput.focus();
      };
      closeVerseSearchBtn.onclick = () => {
        verseSearchDialog.close();
        openVerseSearchBtn.focus();
      };
      verseSearchInput.oninput = runVerseSearch;
      verseSearchIgnoreHarakat.onchange = runVerseSearch;
      openVerseSearchBtn.disabled = false;
    }

    toggleBookmarkBtn.onclick = () => {
      try {
        const added = toggleBookmark(activeEntry.id, localStorage);
        updateBookmarkButton();
        showFeedback(added ? `Bookmark disimpan untuk ${entryLabel(nav, activeEntry)}.` : `Bookmark dihapus untuk ${entryLabel(nav, activeEntry)}.`);
      } catch {
        showFeedback("Bookmark tidak dapat diubah. Periksa akses penyimpanan browser.", true);
      }
    };

    openBookmarksBtn.onclick = () => {
      bookmarkResultsEl.replaceChildren();
      try {
        const items = listBookmarkedIds(allIds, localStorage);
        bookmarkStatusEl.dataset.state = "";
        bookmarkStatusEl.textContent = items.length ? `${items.length} bookmark tersimpan.` : "Belum ada bookmark.";
        for (const saved of items) {
          const entry = nav.byId.get(saved.id);
          if (!entry) continue;
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          const label = document.createElement("span");
          label.textContent = `${entryLabel(nav, entry)} · Hal. ${entry.page} · Juz ${entry.juz}`;
          const time = document.createElement("span");
          time.className = "search-result-meta";
          time.textContent = formatDate(saved.at);
          btn.append(label, time);
          btn.onclick = () => {
            goTo(entry);
            bookmarkDialog.close();
            openBookmarksBtn.focus();
          };
          li.append(btn);
          bookmarkResultsEl.append(li);
        }
      } catch {
        bookmarkStatusEl.dataset.state = "error";
        bookmarkStatusEl.textContent = "Bookmark tidak dapat dibaca dari penyimpanan browser.";
      }
      bookmarkDialog.showModal();
      closeBookmarksBtn.focus();
    };
    closeBookmarksBtn.onclick = () => {
      bookmarkDialog.close();
      openBookmarksBtn.focus();
    };

    let noteEntryId = "";
    let notePrevious: string | undefined;
    let noteBusy = false;

    const setNoteBusy = (value: boolean) => {
      noteBusy = value;
      saveNoteBtn.disabled = value;
      deleteNoteBtn.disabled = value || notePrevious === undefined;
      noteInput.disabled = value;
    };

    const openNoteEditor = async () => {
      const target = activeEntry;
      noteEntryId = target.id;
      noteEntryRefEl.textContent = `${entryLabel(nav, target)} · Hal. ${target.page} · Juz ${target.juz}`;
      noteStatusEl.dataset.state = "";
      noteStatusEl.textContent = "Memuat catatan…";
      noteInput.value = "";
      setNoteBusy(true);
      noteDialog.showModal();
      try {
        notePrevious = await readNote(target.id);
        noteInput.value = notePrevious ?? "";
        noteStatusEl.textContent = notePrevious ? "Catatan tersimpan dimuat." : "Belum ada catatan untuk ayat ini.";
      } catch {
        notePrevious = undefined;
        noteStatusEl.dataset.state = "error";
        noteStatusEl.textContent = "Catatan tidak dapat dibaca dari penyimpanan browser.";
      } finally {
        setNoteBusy(false);
        noteInput.focus();
      }
    };
    openNoteBtn.onclick = openNoteEditor;
    closeNoteBtn.onclick = () => {
      if (!noteBusy) {
        noteDialog.close();
        openNoteBtn.focus();
      }
    };
    saveNoteBtn.onclick = async () => {
      if (noteBusy) return;
      let cleaned: string;
      try {
        cleaned = validateNoteText(noteInput.value);
      } catch (error) {
        noteStatusEl.dataset.state = "error";
        noteStatusEl.textContent = error instanceof Error ? error.message : `Catatan maksimal ${maxNoteLength} karakter.`;
        return;
      }
      const next = cleaned === "" ? undefined : cleaned;
      setNoteBusy(true);
      noteStatusEl.dataset.state = "";
      noteStatusEl.textContent = "Menyimpan…";
      try {
        await writeNote(noteEntryId, notePrevious, next);
        notePrevious = next;
        noteStatusEl.textContent = next === undefined ? "Catatan kosong telah dihapus." : "Catatan tersimpan lokal.";
      } catch (error) {
        noteStatusEl.dataset.state = "error";
        noteStatusEl.textContent = error instanceof NoteConflictError
          ? "Catatan berubah di tab lain. Tutup lalu buka ulang editor sebelum menyimpan."
          : "Gagal menyimpan catatan. Periksa penyimpanan browser.";
      } finally {
        setNoteBusy(false);
      }
    };
    deleteNoteBtn.onclick = async () => {
      if (noteBusy || notePrevious === undefined) return;
      if (!window.confirm("Hapus catatan pribadi untuk ayat ini?")) return;
      setNoteBusy(true);
      noteStatusEl.dataset.state = "";
      noteStatusEl.textContent = "Menghapus…";
      try {
        await writeNote(noteEntryId, notePrevious, undefined);
        notePrevious = undefined;
        noteInput.value = "";
        noteStatusEl.textContent = "Catatan dihapus.";
      } catch (error) {
        noteStatusEl.dataset.state = "error";
        noteStatusEl.textContent = error instanceof NoteConflictError
          ? "Catatan berubah di tab lain. Tutup lalu buka ulang editor sebelum menghapus."
          : "Gagal menghapus catatan.";
      } finally {
        setNoteBusy(false);
      }
    };

    const renderHistoryList = async () => {
      historyResultsEl.replaceChildren();
      try {
        const visits = await readHistory(nav.edition);
        historyStatusEl.dataset.state = "";
        historyStatusEl.textContent = visits.length
          ? `${visits.length} kunjungan terakhir (maks. 30).`
          : "Belum ada riwayat baca.";
        clearHistoryBtn.disabled = visits.length === 0;
        for (const visit of visits) {
          const entry = nav.byId.get(visit.id);
          if (!entry) continue;
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          const label = document.createElement("span");
          const modeLabel = visit.mode === "verse" ? "per ayat" : "per halaman";
          label.textContent = `${entryLabel(nav, entry)} · ${modeLabel}`;
          const time = document.createElement("span");
          time.className = "search-result-meta";
          time.textContent = formatDate(visit.at);
          btn.append(label, time);
          btn.onclick = () => {
            goTo(entry, visit.mode);
            historyDialog.close();
            openHistoryBtn.focus();
          };
          li.append(btn);
          historyResultsEl.append(li);
        }
      } catch {
        historyStatusEl.dataset.state = "error";
        historyStatusEl.textContent = "Riwayat tidak dapat dibaca dari penyimpanan browser.";
        clearHistoryBtn.disabled = true;
      }
    };

    openHistoryBtn.onclick = async () => {
      historyStatusEl.textContent = "Memuat riwayat…";
      historyDialog.showModal();
      await renderHistoryList();
      closeHistoryBtn.focus();
    };
    closeHistoryBtn.onclick = () => {
      historyDialog.close();
      openHistoryBtn.focus();
    };
    clearHistoryBtn.onclick = async () => {
      if (!window.confirm("Hapus semua riwayat baca? Bookmark, catatan, dan posisi terakhir tidak terpengaruh.")) return;
      try {
        await clearHistory(nav.edition);
        await renderHistoryList();
      } catch {
        historyStatusEl.dataset.state = "error";
        historyStatusEl.textContent = "Gagal menghapus riwayat.";
      }
    };

    updateView(Boolean(linked));
    statusEl.hidden = true;
    controlsEl.hidden = false;
    contentEl.hidden = false;
    attributionEl.hidden = false;
    openSearchBtn.disabled = false;
    const audioPanel = await setupAudioPanel(nav, {
      getActiveEntry: () => activeEntry,
      onActiveAyahChange: (entry) => {
        activeEntry = entry;
        updateView(true);
      },
    });
    syncAudio = audioPanel.syncWithEntry;
    if (linked?.openNote) {
      await openNoteEditor();
    }
    window.addEventListener("hashchange", async () => {
      const target = parseReaderLink(window.location.hash, nav);
      if (!target) return;
      activeEntry = target.entry;
      if (target.mode) mode = target.mode;
      updateView(true);
      if (target.openNote) await openNoteEditor();
    });
  } catch {
    statusEl.dataset.state = "error";
    statusEl.textContent = "Paket lokal Tanzil belum dapat dibuka. Jalankan npm run corpus:pack lalu mulai ulang server.";
  }
}
