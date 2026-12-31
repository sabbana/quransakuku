import { clearHistory, readHistory, recordHistory } from "./history.mts";
import type { Mode } from "./navigation.mts";

type HistoryEntry = { id: string; reference: string; page: number; juz: number };

type HistoryElements = {
  trigger: HTMLButtonElement;
  dialog: HTMLDialogElement;
  list: HTMLElement;
  status: HTMLElement;
  clear: HTMLButtonElement;
};

export function createHistoryPanel(
  { trigger, dialog, list, status, clear }: HistoryElements,
  edition: string,
  entries: HistoryEntry[],
  choose: (id: string, mode: Mode) => void,
) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
  let pending = Promise.resolve();
  let writeFailed = false;
  let revision = 0;

  function queueWrite(write: () => Promise<unknown>) {
    pending = pending.then(write).then(
      () => { writeFailed = false; },
      () => { writeFailed = true; },
    );
    return pending;
  }

  async function refresh() {
    const current = ++revision;
    clear.disabled = true;
    status.dataset.state = "";
    status.textContent = "Memuat riwayat…";
    list.replaceChildren();
    try {
      await pending;
      const visits = await readHistory(edition);
      if (current !== revision || !dialog.open) return;
      for (const visit of visits) {
        const entry = byId.get(visit.id);
        if (!entry) continue;
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `Entri ${entry.reference} · Halaman ${entry.page} · Juz ${entry.juz}`;
        const time = document.createElement("time");
        const timestamp = new Date(visit.at);
        time.className = "history-time";
        time.dateTime = timestamp.toISOString();
        time.textContent = dateFormat.format(timestamp);
        button.append(time);
        button.onclick = () => {
          dialog.close();
          choose(visit.id, visit.mode);
        };
        item.append(button);
        list.append(item);
      }
      clear.disabled = visits.length === 0;
      status.dataset.state = writeFailed ? "error" : "";
      status.textContent = writeFailed ? "Perubahan riwayat tidak dapat disimpan."
        : list.childElementCount ? "" : "Belum ada riwayat baca.";
    } catch {
      if (current !== revision || !dialog.open) return;
      status.dataset.state = "error";
      status.textContent = "Riwayat tidak dapat dibuka. Periksa penyimpanan browser.";
    }
  }

  trigger.onclick = () => {
    dialog.showModal();
    void refresh();
  };
  clear.onclick = () => {
    if (!window.confirm("Hapus seluruh riwayat baca di browser ini?")) return;
    queueWrite(() => clearHistory(edition));
    void refresh();
  };
  return (id: string, mode: Mode) => queueWrite(() => recordHistory(edition, id, mode));
}
