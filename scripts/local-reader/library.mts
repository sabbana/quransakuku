import { setupLibraryBackup } from "./library-backup-panel.mts";
import {
  type LibraryCollectionGroup,
  type LibraryItem,
  type LibraryOrder,
  filterLibraryGroups,
  sortLibraryItems,
} from "./library-search.mts";
import { type Entry, type LocalPack, type NavigationIndex, buildNavigationIndex, readerLink } from "./navigation.mts";
import { applyReaderPrefs, readReaderPrefs } from "./preferences.mts";
import { listBookmarkedIds, readHistory, readNotes, readSavedPack } from "./storage.mts";

applyReaderPrefs(readReaderPrefs());
if (typeof window.matchMedia === "function") {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    const current = readReaderPrefs();
    if (current.colorMode === "system") applyReaderPrefs(current);
  });
}

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

function formatDate(timestamp: number | undefined): string {
  if (timestamp === undefined) return "";
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? dateFormat.format(date) : "";
}

function makeItem(
  nav: NavigationIndex,
  entry: Entry,
  kind: LibraryItem["kind"],
  kindLabel: string,
  extra: { href: string; preview?: string; at?: number },
): LibraryItem {
  const info = nav.surasByNumber.get(entry.surah);
  const surahTname = info?.tname ?? `Surah ${entry.surah}`;
  return {
    kind,
    kindLabel,
    id: entry.id,
    surah: entry.surah,
    ayah: entry.ayah,
    page: entry.page,
    juz: entry.juz,
    surahName: info?.name ?? "",
    surahTname,
    reference: `${entry.surah}:${entry.ayah}`,
    title: `${surahTname} ${entry.surah}:${entry.ayah} · Hal. ${entry.page} · Juz ${entry.juz}`,
    ...extra,
  };
}

function renderCard(item: LibraryItem, showKind: boolean): HTMLLIElement {
  const li = document.createElement("li");
  const link = document.createElement("a");
  link.href = item.href;

  if (showKind) {
    const kind = document.createElement("span");
    kind.className = "library-kind";
    kind.textContent = item.kindLabel;
    link.append(kind);
  }

  const title = document.createElement("strong");
  title.textContent = item.title;
  link.append(title);

  if (item.preview !== undefined) {
    const preview = document.createElement("span");
    const chars = Array.from(item.preview);
    preview.textContent = chars.length > 160 ? `${chars.slice(0, 160).join("")}…` : item.preview;
    link.append(preview);
  }

  const when = formatDate(item.at);
  if (when) {
    const time = document.createElement("time");
    time.dateTime = new Date(item.at as number).toISOString();
    time.textContent = when;
    link.append(time);
  }

  li.append(link);
  return li;
}

async function readPack(): Promise<LocalPack> {
  const saved = await readSavedPack().catch(() => undefined);
  if (saved && !navigator.onLine) return saved.pack;
  try {
    const response = await fetch("/corpus-pack.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as LocalPack;
  } catch (error) {
    if (saved) return saved.pack;
    throw error;
  }
}

async function safeRead(
  kind: LibraryCollectionGroup["kind"],
  label: string,
  loader: () => LibraryItem[] | Promise<LibraryItem[]>,
): Promise<LibraryCollectionGroup> {
  try {
    return { kind, label, items: await loader() };
  } catch {
    return { kind, label, items: null };
  }
}

function loadGroups(nav: NavigationIndex): Promise<LibraryCollectionGroup[]> {
  const ids = nav.entries.map((entry) => entry.id);
  return Promise.all([
    safeRead("bookmark", "bookmark", () =>
      listBookmarkedIds(ids, localStorage).flatMap(({ id, at }) => {
        const entry = nav.byId.get(id);
        return entry ? [makeItem(nav, entry, "bookmark", "Bookmark", { href: readerLink({ id }), at })] : [];
      }),
    ),
    safeRead("catatan", "catatan pribadi", async () => {
      const notes = await readNotes(ids);
      return nav.entries.flatMap((entry) => {
        const note = notes.get(entry.id);
        return note
          ? [makeItem(nav, entry, "catatan", "Catatan pribadi", {
              href: readerLink({ id: entry.id, note: true }),
              preview: note.text,
              at: note.at,
            })]
          : [];
      });
    }),
    safeRead("riwayat", "riwayat baca", async () => {
      const visits = await readHistory(nav.edition);
      return visits.flatMap((visit) => {
        const entry = nav.byId.get(visit.id);
        return entry
          ? [makeItem(nav, entry, "riwayat", "Riwayat baca", {
              href: readerLink({ id: entry.id, mode: visit.mode }),
              at: visit.at,
            })]
          : [];
      });
    }),
  ]);
}

const statusEl = document.getElementById("library-status");
const collectionsEl = document.getElementById("library-collections");
const formEl = document.querySelector<HTMLFormElement>("#library-filters");
const queryInput = document.querySelector<HTMLInputElement>("#library-query");
const categorySelect = document.querySelector<HTMLSelectElement>("#library-category");
const orderSelect = document.querySelector<HTMLSelectElement>("#library-order");
const resetBtn = document.querySelector<HTMLButtonElement>("#library-reset");
const resultsStatusEl = document.getElementById("library-results-status");
const combinedSection = document.getElementById("library-combined");
const combinedList = combinedSection?.querySelector("ul");

if (
  statusEl && collectionsEl && formEl && queryInput && categorySelect &&
  orderSelect && resetBtn && resultsStatusEl && combinedSection && combinedList
) {
  try {
    const pack = await readPack();
    const nav = buildNavigationIndex(pack);
    let snapshot = await loadGroups(nav);

    const render = () => {
      const term = queryInput.value;
      const category = categorySelect.value;
      const order: LibraryOrder = orderSelect.value === "surah" ? "surah" : "newest";
      const searching = term.trim().length > 0;
      const combine = searching && category === "all";
      const filtered = filterLibraryGroups(snapshot, term, category);
      const byKind = new Map(filtered.map((group) => [group.kind, group]));

      let total = 0;
      let hadError = false;

      if (combine) {
        const allItems = sortLibraryItems(filtered.flatMap((group) => group.items ?? []), order);
        combinedList.replaceChildren(...allItems.map((item) => renderCard(item, true)));
      } else {
        combinedList.replaceChildren();
      }

      for (const base of snapshot) {
        const group = byKind.get(base.kind);
        const section = document.getElementById(base.kind);
        const list = section?.querySelector("ul");
        const message = section?.querySelector("p");
        if (!section || !list || !message) continue;

        if (!group) {
          section.hidden = true;
          list.replaceChildren();
          continue;
        }

        const failed = group.items === null;
        const items = group.items ?? [];
        total += items.length;
        hadError ||= failed;
        section.hidden = searching && !failed && (combine || items.length === 0);
        list.replaceChildren(...(combine ? [] : sortLibraryItems(items, order).map((item) => renderCard(item, false))));
        message.hidden = items.length > 0;
        message.dataset.state = failed ? "error" : "";
        message.textContent = failed
          ? `${group.label[0].toUpperCase()}${group.label.slice(1)} tidak dapat dibuka dari penyimpanan browser.`
          : `Belum ada ${group.label}.`;
      }

      combinedSection.hidden = !combine || total === 0;
      resultsStatusEl.textContent = !searching && category === "all"
        ? ""
        : total > 0
          ? `${total} hasil`
          : hadError
            ? "Tidak ada hasil pada koleksi yang tersedia."
            : searching
              ? "Tidak ada hasil."
              : "";
      resetBtn.disabled = term === "" && category === "all" && order === "newest";
    };

    formEl.onsubmit = (event) => event.preventDefault();
    queryInput.oninput = render;
    categorySelect.onchange = render;
    orderSelect.onchange = render;
    resetBtn.onclick = () => {
      formEl.reset();
      queryInput.focus();
      render();
    };

    const refresh = async () => {
      snapshot = await loadGroups(nav);
      render();
    };
    window.addEventListener("pageshow", async (event) => {
      if (!event.persisted) return;
      await refresh();
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/local-reader-sw.js").catch(() => undefined);
    }

    setupLibraryBackup(nav.edition, nav.entries.map((entry) => entry.id), refresh);
    render();
    statusEl.hidden = true;
    collectionsEl.hidden = false;
  } catch {
    statusEl.dataset.state = "error";
    statusEl.textContent = "Paket lokal Tanzil belum dapat dibuka. Kembali ke Baca untuk mengunduh paket saat daring.";
  }
}
