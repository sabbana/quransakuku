import type { DummyPack } from "../pre-f02/pack.mts";
import { bookmarkSavedAt, bookmarkedEntries } from "./bookmarks.mts";
import { readHistory } from "./history.mts";
import { setupLibraryBackup } from "./library-backup-panel.mts";
import { type LibraryCollection, type LibraryItem, type LibraryOrder, filterLibrary, sortLibraryItems } from "./library-search.mts";
import { readerEntries, readerLink } from "./navigation.mts";
import { readNotes } from "./notes.mts";
import { loadReaderPack, savedReaderPack } from "./reader-offline.mts";

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

function listItem(item: LibraryItem, collection?: string): HTMLLIElement {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.href = item.href;
  if (collection) {
    const kind = document.createElement("span");
    kind.className = "library-kind";
    kind.textContent = collection[0].toUpperCase() + collection.slice(1);
    link.append(kind);
  }
  const title = document.createElement("strong");
  title.textContent = item.title;
  link.append(title);
  if (item.preview !== undefined) {
    const preview = document.createElement("span");
    const characters = Array.from(item.preview);
    preview.textContent = characters.length > 160 ? `${characters.slice(0, 160).join("")}…` : item.preview;
    link.append(preview);
  }
  const timestamp = new Date(item.at ?? Number.NaN);
  if (Number.isFinite(timestamp.getTime())) {
    const time = document.createElement("time");
    time.dateTime = timestamp.toISOString();
    time.textContent = dateFormat.format(timestamp);
    link.append(time);
  }
  row.append(link);
  return row;
}

async function readCollection(
  kind: LibraryCollection["kind"],
  label: string,
  read: () => LibraryItem[] | Promise<LibraryItem[]>,
): Promise<LibraryCollection> {
  try {
    return { kind, label, items: await read() };
  } catch {
    return { kind, label, items: null };
  }
}

function loadCollections(pack: DummyPack) {
  const entries = readerEntries(pack);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const metadata = (entry: typeof entries[number]) => ({
    title: `Entri ${entry.reference} · Halaman ${entry.page} · Juz ${entry.juz}`,
    reference: entry.reference,
    surah: entry.surah,
    ayah: entry.ayah,
  });

  return Promise.all([
    readCollection("bookmark", "bookmark", () => bookmarkedEntries(entries, localStorage).map((entry) => ({
      ...metadata(entry), href: readerLink({ id: entry.id }), at: bookmarkSavedAt(entry.id, localStorage),
    }))),
    readCollection("catatan", "catatan pribadi", async () => {
      const notes = await readNotes(entries.map(({ id }) => id));
      return entries.flatMap((entry) => {
        const note = notes.get(entry.id);
        return note === undefined ? [] : [{
          ...metadata(entry), href: readerLink({ id: entry.id, note: true }), preview: note.text, at: note.at,
        }];
      });
    }),
    readCollection("riwayat", "riwayat baca", async () => {
      const visits = await readHistory(pack.edition);
      return visits.flatMap((visit) => {
        const entry = byId.get(visit.id);
        return entry ? [{
          ...metadata(entry), href: readerLink({ id: entry.id, mode: visit.mode }), at: visit.at,
        }] : [];
      });
    }),
  ]);
}

const status = document.getElementById("library-status");
const collections = document.getElementById("library-collections");
const form = document.querySelector<HTMLFormElement>("#library-filters");
const query = document.querySelector<HTMLInputElement>("#library-query");
const category = document.querySelector<HTMLSelectElement>("#library-category");
const sort = document.querySelector<HTMLSelectElement>("#library-order");
const reset = document.querySelector<HTMLButtonElement>("#library-reset");
const resultsStatus = document.getElementById("library-results-status");
const combined = document.getElementById("library-combined");
const combinedList = combined?.querySelector("ul");

if (status && collections && form && query && category && sort && reset && resultsStatus && combined && combinedList) {
  try {
    const pack = await loadReaderPack(await savedReaderPack());
    let snapshot = await loadCollections(pack);

    function render(term: string, kind: string, order: LibraryOrder) {
      const searching = term.trim().length > 0;
      const combine = searching && kind === "all";
      const groups = filterLibrary(snapshot, term, kind);
      const byKind = new Map(groups.map((group) => [group.kind, group]));
      let count = 0;
      let unavailable = false;

      combinedList?.replaceChildren(...(combine
        ? sortLibraryItems(groups.flatMap(({ items, label }) =>
          (items ?? []).map((item) => ({ ...item, label }))), order)
          .map(({ label, ...item }) => listItem(item, label))
        : []));

      for (const { kind } of snapshot) {
        const group = byKind.get(kind);
        const section = document.getElementById(kind);
        const list = section?.querySelector("ul");
        const message = section?.querySelector("p");
        if (!section || !list || !message) continue;
        if (!group) {
          section.hidden = true;
          list.replaceChildren();
          continue;
        }

        const items = group.items ?? [];
        const failed = group.items === null;
        count += items.length;
        unavailable ||= failed;
        section.hidden = searching && !failed && (combine || items.length === 0);
        list.replaceChildren(...(combine ? [] : sortLibraryItems(items, order).map((item) => listItem(item))));
        message.hidden = items.length > 0;
        message.dataset.state = failed ? "error" : "";
        const { label } = group;
        message.textContent = failed
          ? `${label[0].toUpperCase()}${label.slice(1)} tidak dapat dibuka dari penyimpanan browser.`
          : `Belum ada ${label}.`;
      }

      if (combined) combined.hidden = !combine || count === 0;
      if (resultsStatus) resultsStatus.textContent = !searching && kind === "all" ? ""
        : count ? `${count} hasil`
        : unavailable ? "Tidak ada hasil pada koleksi yang tersedia."
        : searching ? "Tidak ada hasil." : "";
    }

    const apply = () => {
      const order = sort.value === "surah" ? "surah" : "newest";
      render(query.value, category.value, order);
      reset.disabled = query.value === "" && category.value === "all" && order === "newest";
    };
    form.onsubmit = (event) => event.preventDefault();
    query.oninput = apply;
    category.onchange = apply;
    sort.onchange = apply;
    reset.onclick = () => {
      form.reset();
      query.focus();
      apply();
    };
    apply();
    collections.hidden = false;
    status.hidden = true;
    const refresh = async () => {
      snapshot = await loadCollections(pack);
      apply();
    };
    setupLibraryBackup(pack.edition, readerEntries(pack).map(({ id }) => id), refresh);
    window.addEventListener("pageshow", async (event) => {
      if (event.persisted) await refresh();
    });
  } catch {
    status.dataset.state = "error";
    status.textContent = "Paket dummy belum dapat dibuka. Kembali ke Baca untuk mengunduh paket saat daring.";
  }
}
