import {
  type BackupCollection,
  type BackupPreview,
  type BackupResolution,
  type PreviewAction,
  type PreviewItem,
  backupChoiceKey,
  backupResolution,
  isBackupConflict,
  planBackupImport,
} from "./library-backup.mts";

type Row = PreviewItem<{ id: string; at?: number; text?: string; mode?: "page" | "verse" }>;

const actionText: Record<PreviewAction, string> = {
  add: "Baru · tambahkan",
  same: "Sama · lewati",
  "keep-local": "Konflik · pertahankan data lokal",
  "use-backup": "Konflik · gunakan kunjungan yang lebih baru",
  excluded: "Lewati · di luar batas 30 entri riwayat",
  unavailable: "Tidak dapat dibandingkan · lewati",
};

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "medium" });

function addText(parent: HTMLElement, text: string, className?: string) {
  const paragraph = document.createElement("p");
  if (className) paragraph.className = className;
  paragraph.textContent = text;
  parent.append(paragraph);
  return paragraph;
}

function rowView(
  item: Row,
  collection: BackupCollection,
  collectionLabel: string,
  choices: Map<string, BackupResolution>,
  changed: () => void,
  onHistoryStatus: (updater: (kept: ReadonlySet<string>) => void) => void,
): HTMLLIElement {
  const { incoming, local, action } = item;
  const row = document.createElement("li");
  row.className = "backup-preview-item";
  const title = document.createElement("strong");
  const coordinates = incoming.id.split(":").slice(-2).join(":");
  title.textContent = `Ayat ${coordinates}`;
  row.append(title);

  for (const [sourceLabel, record] of [["Cadangan", incoming], ["Lokal", local]] as const) {
    if (!record || (sourceLabel === "Lokal" && !isBackupConflict(action))) continue;
    const timestamp = new Date(record.at ?? Number.NaN);
    const when = Number.isFinite(timestamp.getTime()) ? dateFormat.format(timestamp) : "tanpa tanggal";
    const mode = record.mode === "verse" ? " · per ayat" : record.mode === "page" ? " · per halaman" : "";
    addText(row, `${sourceLabel} · ${when}${mode}`, "status");
    if (record.text !== undefined) addText(row, record.text, "backup-preview-text");
  }

  const outcome = addText(row, actionText[action], "backup-preview-action");
  if (collection === "history" && (action === "add" || action === "excluded")) {
    onHistoryStatus((kept) => {
      outcome.textContent = kept.has(incoming.id) ? actionText.add : actionText.excluded;
    });
  }

  if (isBackupConflict(action)) {
    outcome.dataset.conflict = "";
    const select = document.createElement("select");
    select.className = "backup-resolution";
    select.setAttribute("aria-label", `Penyelesaian ${collectionLabel} ayat ${coordinates}`);
    select.add(new Option("Pertahankan lokal", "local"));
    select.add(new Option("Gunakan cadangan", "backup"));
    select.value = backupResolution(choices, collection, item);
    const updateLabel = () => {
      const resolution = select.value === "backup" ? "backup" : "local";
      outcome.textContent = resolution === "backup" ? "Konflik · gunakan cadangan" : actionText["keep-local"];
    };
    select.onchange = () => {
      choices.set(backupChoiceKey(collection, incoming.id), select.value === "backup" ? "backup" : "local");
      updateLabel();
      changed();
    };
    updateLabel();
    row.append(select);
  }
  return row;
}

export function renderBackupPreview(
  container: HTMLElement,
  preview: BackupPreview,
  choices: Map<string, BackupResolution>,
): boolean {
  const groups = [
    { key: "bookmarks", label: "Bookmark", items: preview.bookmarks },
    { key: "notes", label: "Catatan pribadi", items: preview.notes },
    { key: "history", label: "Riwayat baca", items: preview.history },
  ] as const;
  const rows = groups.flatMap<Row>(({ items }) => items);
  container.replaceChildren();
  if (!rows.length) {
    addText(container, "Cadangan ini kosong.");
    return false;
  }

  const count = (action: PreviewAction) => rows.filter((row) => row.action === action).length;
  const summary = [
    `${rows.length} item`,
    `${count("add")} baru`,
    `${count("same")} sama`,
    `${rows.filter((row) => isBackupConflict(row.action)).length} konflik`,
  ];
  if (count("unavailable")) summary.push(`${count("unavailable")} tidak dapat dibandingkan`);
  addText(container, summary.join(" · "));

  const retention = addText(container, "", "status");
  retention.setAttribute("role", "status");
  const historyStatusUpdaters: ((kept: ReadonlySet<string>) => void)[] = [];
  const updateRetention = () => {
    const { keptHistory, excludedHistory, droppedHistory } = planBackupImport(preview, choices);
    for (const updateStatus of historyStatusUpdaters) updateStatus(keptHistory);
    const messages = [];
    if (excludedHistory) messages.push(`${excludedHistory} entri cadangan di luar batas 30 riwayat.`);
    if (droppedHistory) messages.push(`${droppedHistory} entri riwayat lokal akan keluar dari batas 30 entri.`);
    retention.textContent = messages.join(" ");
    retention.hidden = messages.length === 0;
  };

  for (const { key, label, items } of groups) {
    if (!items.length) continue;
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = `${label} (${items.length})`;
    const list = document.createElement("ul");
    list.className = "backup-preview-list";
    for (const item of items) {
      list.append(rowView(item, key, label, choices, updateRetention, (updater) => historyStatusUpdaters.push(updater)));
    }
    section.append(heading, list);
    container.append(section);
  }
  updateRetention();

  return rows.some(({ action }) => action !== "unavailable");
}
