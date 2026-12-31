import type { DummyPack } from "../pre-f02/pack.mts";
import { bookmarkedEntries, toggleBookmark } from "./bookmarks.mts";
import { createHistoryPanel } from "./history-panel.mts";
import { type Mode, partitionStart, readerEntries, readerTarget, readerView, savedReaderPosition, searchDummySurahs } from "./navigation.mts";
import { createNoteEditor } from "./note-editor.mts";
import { openReaderPack } from "./reader-offline.mts";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Elemen prototipe tidak ditemukan: ${id}`);
  return found as T;
}

const controls = element<HTMLFieldSetElement>("controls");
const position = element("position");
const reading = element("reading");
const readingTitle = element("reading-title");
const list = element("entries");
const pageMode = element<HTMLButtonElement>("page-mode");
const verseMode = element<HTMLButtonElement>("verse-mode");
const pageSelect = element<HTMLSelectElement>("page-select");
const juzSelect = element<HTMLSelectElement>("juz-select");
const previous = element<HTMLButtonElement>("previous");
const next = element<HTMLButtonElement>("next");
const storageStatus = element("storage-status");
const openSearch = element<HTMLButtonElement>("open-search");
const searchDialog = element<HTMLDialogElement>("search-dialog");
const searchInput = element<HTMLInputElement>("surah-search");
const searchResults = element("search-results");
const searchStatus = element("search-status");
const bookmarkToggle = element<HTMLButtonElement>("bookmark-toggle");
const bookmarkStatus = element("bookmark-status");
const openBookmarks = element<HTMLButtonElement>("open-bookmarks");
const bookmarksDialog = element<HTMLDialogElement>("bookmarks-dialog");
const bookmarksEmpty = element("bookmarks-empty");
const bookmarksList = element("bookmarks-list");
const noteButton = element<HTMLButtonElement>("open-note");
const editNote = createNoteEditor({
  dialog: element<HTMLDialogElement>("note-dialog"),
  form: element<HTMLFormElement>("note-form"),
  reference: element("note-reference"),
  field: element<HTMLTextAreaElement>("note-text"),
  status: element("note-status"),
  save: element<HTMLButtonElement>("save-note"),
  remove: element<HTMLButtonElement>("delete-note"),
  close: element<HTMLButtonElement>("close-note"),
});
const positionKey = "quran-saku:dummy-reader-position";

function startReader(pack: DummyPack) {
  const entries = readerEntries(pack);
  let mode: Mode = "page";
  let activeId = entries[0].id;
  let navigationRevision = 0;
  const remember = createHistoryPanel({
    trigger: element<HTMLButtonElement>("open-history"),
    dialog: element<HTMLDialogElement>("history-dialog"),
    list: element("history-list"),
    status: element("history-status"),
    clear: element<HTMLButtonElement>("clear-history"),
  }, pack.edition, entries, async (id, previousMode) => {
    if (await selectEntry(id, previousMode)) readingTitle.focus();
  });
  try {
    const saved = savedReaderPosition(entries, localStorage.getItem(positionKey));
    if (saved) {
      ({ activeId, mode } = saved);
      storageStatus.textContent = "Posisi baca terakhir dipulihkan.";
      storageStatus.hidden = false;
    }
  } catch {
    showStorageError();
  }

  for (const [partition, select] of [["page", pageSelect], ["juz", juzSelect]] as const) {
    const numbers = new Set(entries.map((entry) => entry[partition]));
    for (const number of numbers) select.add(new Option(String(number), String(number)));
    select.onchange = () => {
      const entry = partitionStart(entries, partition, Number(select.value));
      if (entry) selectEntry(entry.id);
    };
  }

  async function selectEntry(id: string, nextMode?: Mode) {
    const revision = ++navigationRevision;
    await remember(id, nextMode ?? mode);
    if (revision !== navigationRevision) return false;
    activeId = id;
    mode = nextMode ?? mode;
    bookmarkStatus.textContent = "";
    updatePosition();
    return true;
  }

  function showStorageError() {
    storageStatus.textContent = "Penyimpanan browser tidak tersedia. Posisi baca tidak tersimpan.";
    storageStatus.dataset.state = "error";
    storageStatus.hidden = false;
  }

  function updatePosition() {
    render();
    try {
      localStorage.setItem(positionKey, JSON.stringify({ activeId, mode }));
      storageStatus.hidden = true;
      delete storageStatus.dataset.state;
    } catch {
      showStorageError();
    }
  }

  function render() {
    const view = readerView(entries, activeId, mode);
    pageMode.setAttribute("aria-pressed", String(mode === "page"));
    verseMode.setAttribute("aria-pressed", String(mode === "verse"));
    pageSelect.value = String(view.active.page);
    juzSelect.value = String(view.active.juz);
    position.textContent = `Posisi ${view.active.reference} · Halaman ${view.active.page} · Juz ${view.active.juz}`;
    readingTitle.textContent = mode === "page" ? `Halaman ${view.active.page}` : `Entri ${view.active.reference}`;
    noteButton.onclick = () => { void editNote(view.active.id, view.active.reference); };
    try {
      bookmarkToggle.setAttribute("aria-pressed", String(bookmarkedEntries([view.active], localStorage).length > 0));
    } catch {
      bookmarkToggle.setAttribute("aria-pressed", "false");
    }

    const focusedId = (document.activeElement as HTMLElement | null)?.dataset.entryId;
    const buttons = new Map<string, HTMLButtonElement>();
    list.replaceChildren(...view.visible.map((entry) => {
      const row = document.createElement("li");
      if (entry.id === activeId) row.dataset.current = "";
      if (mode === "page") {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.entryId = entry.id;
        button.textContent = `Entri ${entry.reference}`;
        if (entry.id === activeId) button.setAttribute("aria-current", "true");
        button.onclick = () => selectEntry(entry.id);
        buttons.set(entry.id, button);
        row.append(button);
      }
      const text = document.createElement("p");
      text.className = "entry-text";
      text.textContent = entry.text;
      const note = document.createElement("p");
      note.className = "entry-note";
      note.textContent = entry.note;
      row.append(text, note);
      return row;
    }));
    if (focusedId) buttons.get(focusedId)?.focus({ preventScroll: true });

    const label = mode === "page" ? "Halaman" : "Entri";
    previous.setAttribute("aria-label", `${label} sebelumnya`);
    next.setAttribute("aria-label", `${label} berikutnya`);
    previous.disabled = !view.previous;
    next.disabled = !view.next;
    previous.onclick = async () => {
      if (view.previous && await selectEntry(view.previous.id) && previous.disabled) readingTitle.focus();
    };
    next.onclick = async () => {
      if (view.next && await selectEntry(view.next.id) && next.disabled) readingTitle.focus();
    };
  }

  async function chooseSurah(id: string) {
    searchDialog.close();
    if (await selectEntry(id)) readingTitle.focus();
  }

  function renderSearch() {
    const matches = searchDummySurahs(entries, searchInput.value);
    searchStatus.textContent = matches.length ? `${matches.length} surah dummy` : "Surah dummy tidak ditemukan.";
    searchResults.replaceChildren(...matches.map(({ id, name }) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.onclick = () => chooseSurah(id);
      item.append(button);
      return item;
    }));
  }

  openSearch.onclick = () => {
    searchInput.value = "";
    renderSearch();
    searchDialog.showModal();
    searchInput.focus();
  };
  searchInput.oninput = renderSearch;
  searchInput.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      searchDialog.close();
      openSearch.focus();
    } else if (event.key === "Enter" && searchResults.childElementCount === 1) {
      event.preventDefault();
      searchResults.querySelector("button")?.click();
    }
  };
  bookmarkToggle.onclick = () => {
    try {
      const marked = toggleBookmark(activeId, localStorage);
      bookmarkToggle.setAttribute("aria-pressed", String(marked));
      bookmarkStatus.textContent = marked ? "Bookmark disimpan." : "Bookmark dihapus.";
      delete bookmarkStatus.dataset.state;
    } catch {
      bookmarkStatus.textContent = "Bookmark gagal diubah. Penyimpanan browser tidak tersedia.";
      bookmarkStatus.dataset.state = "error";
    }
  };
  openBookmarks.onclick = () => {
    bookmarksList.replaceChildren();
    try {
      const bookmarks = bookmarkedEntries(entries, localStorage);
      bookmarksEmpty.textContent = "Belum ada bookmark.";
      bookmarksEmpty.hidden = bookmarks.length > 0;
      delete bookmarksEmpty.dataset.state;
      for (const entry of bookmarks) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `Entri ${entry.reference} · Halaman ${entry.page} · Juz ${entry.juz}`;
        button.onclick = async () => {
          bookmarksDialog.close();
          if (await selectEntry(entry.id)) readingTitle.focus();
        };
        item.append(button);
        bookmarksList.append(item);
      }
    } catch {
      bookmarksEmpty.textContent = "Daftar bookmark tidak dapat dibuka.";
      bookmarksEmpty.dataset.state = "error";
      bookmarksEmpty.hidden = false;
    }
    bookmarksDialog.showModal();
  };
  pageMode.onclick = () => { mode = "page"; updatePosition(); };
  verseMode.onclick = () => { mode = "verse"; updatePosition(); };
  render();
  controls.disabled = false;
  reading.hidden = false;

  async function followReaderLink() {
    const target = readerTarget(entries, location.hash);
    if (!target) return;
    history.replaceState(null, "", "/");
    if (await selectEntry(target.entry.id, target.mode)) {
      if (target.note) {
        noteButton.focus();
        await editNote(target.entry.id, target.entry.reference);
      } else {
        readingTitle.focus();
      }
    }
  }
  void followReaderLink();
  window.addEventListener("hashchange", () => { void followReaderLink(); });
}

try {
  const pack = await openReaderPack(element<HTMLButtonElement>("download-pack"), element("offline-status"));
  startReader(pack);
} catch (error) {
  position.dataset.state = "error";
  position.textContent = "Paket dummy gagal dimuat. Muat ulang halaman untuk mencoba lagi.";
  console.error(error);
}
