import { renderBackupPreview } from "./library-backup-preview.mts";
import {
  type BackupPreview,
  type BackupResolution,
  type LibraryBackup,
  backupMaxBytes,
  exportLibraryBackup,
  parseLibraryBackup,
  previewLibraryBackup,
  restoreLibraryBackup,
} from "./library-backup.mts";

function downloadBackup(file: Blob) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `quran-saku-cadangan-tanzil-lokal-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function setupLibraryBackup(edition: string, ids: string[], refresh: () => Promise<void>) {
  const exportButton = document.querySelector<HTMLButtonElement>("#library-export");
  const importButton = document.querySelector<HTMLButtonElement>("#library-import");
  const input = document.querySelector<HTMLInputElement>("#library-backup-file");
  const status = document.getElementById("library-backup-status");
  const dialog = document.querySelector<HTMLDialogElement>("#library-backup-preview");
  const heading = document.getElementById("backup-preview-heading");
  const source = document.getElementById("backup-preview-source");
  const previewStatus = document.getElementById("backup-preview-status");
  const content = document.getElementById("backup-preview-content");
  const cancel = document.querySelector<HTMLButtonElement>("#backup-preview-cancel");
  const apply = document.querySelector<HTMLButtonElement>("#backup-preview-apply");
  if (!exportButton || !importButton || !input || !status || !dialog || !heading ||
      !source || !previewStatus || !content || !cancel || !apply) return;

  let pending: { backup: LibraryBackup; preview: BackupPreview; choices: Map<string, BackupResolution> } | undefined;
  let committing = false;

  const setBusy = (value: boolean) => {
    exportButton.disabled = value;
    importButton.disabled = value;
  };
  const show = (message: string, isError = false) => {
    status.textContent = message;
    status.dataset.state = isError ? "error" : "";
  };

  exportButton.onclick = async () => {
    setBusy(true);
    show("Menyiapkan cadangan…");
    try {
      const file = new Blob([await exportLibraryBackup(edition, ids)], { type: "application/json" });
      if (file.size > backupMaxBytes) {
        show("Cadangan melebihi batas 1 MB.", true);
      } else {
        downloadBackup(file);
        show("Berkas cadangan siap diunduh.");
      }
    } catch {
      show("Ekspor gagal. Periksa akses ke penyimpanan browser.", true);
    } finally {
      setBusy(false);
    }
  };

  importButton.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > backupMaxBytes) {
      show("Berkas cadangan melebihi batas 1 MB.", true);
      return;
    }

    setBusy(true);
    show("Memeriksa berkas cadangan…");
    try {
      const backup = parseLibraryBackup(await file.text(), edition, ids);
      const preview = await previewLibraryBackup(backup);
      const choices = new Map<string, BackupResolution>();
      pending = { backup, preview, choices };
      source.textContent = file.name;
      previewStatus.textContent = "";
      apply.disabled = !renderBackupPreview(content, preview, choices);
      dialog.showModal();
      content.scrollTop = 0;
      heading.focus();
      show("");
    } catch (error) {
      show(error instanceof Error ? error.message : "Berkas cadangan tidak dapat dibuka.", true);
    } finally {
      if (!dialog.open) setBusy(false);
    }
  };

  cancel.onclick = () => dialog.close("cancel");
  dialog.oncancel = (event) => {
    event.preventDefault();
    if (!committing) dialog.close("cancel");
  };
  dialog.onclose = () => {
    pending = undefined;
    source.textContent = "";
    previewStatus.textContent = "";
    content.replaceChildren();
    setBusy(false);
    importButton.focus();
    if (dialog.returnValue === "cancel") show("Impor dibatalkan.");
  };

  apply.onclick = async () => {
    if (!pending || committing) return;
    const { backup, preview, choices } = pending;
    const selected = new Map(choices);
    committing = true;
    apply.disabled = true;
    cancel.disabled = true;
    previewStatus.textContent = "Memeriksa ulang koleksi lokal…";
    try {
      const current = await previewLibraryBackup(backup);
      if (JSON.stringify(current) !== JSON.stringify(preview)) {
        const nextChoices = new Map<string, BackupResolution>();
        pending = { backup, preview: current, choices: nextChoices };
        renderBackupPreview(content, current, nextChoices);
        previewStatus.textContent = "Koleksi lokal berubah. Tinjau ulang pratinjau dan pilihan konflik sebelum menggabungkan.";
        content.scrollTop = 0;
        heading.focus();
        return;
      }

      const failed = await restoreLibraryBackup(edition, current, selected);
      await refresh();
      show(
        failed.length
          ? `Impor belum tuntas untuk ${failed.join(", ")}. Bagian lain telah diproses. Anda bisa mencoba ulang.`
          : "Impor selesai. Koleksi cadangan telah digabung.",
        failed.length > 0,
      );
      dialog.close("imported");
    } catch {
      previewStatus.textContent = "Impor belum dapat diselesaikan. Periksa penyimpanan browser, lalu coba lagi.";
    } finally {
      committing = false;
      cancel.disabled = false;
      if (dialog.open && pending) {
        const { bookmarks, notes, history } = pending.preview;
        apply.disabled = ![...bookmarks, ...notes, ...history].some(({ action }) => action !== "unavailable");
      }
    }
  };
}
