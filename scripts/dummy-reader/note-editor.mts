import { NoteConflictError, readNote, writeNote } from "./notes.mts";

type EditorElements = {
  dialog: HTMLDialogElement;
  form: HTMLFormElement;
  reference: HTMLElement;
  field: HTMLTextAreaElement;
  status: HTMLElement;
  save: HTMLButtonElement;
  remove: HTMLButtonElement;
  close: HTMLButtonElement;
};

export function createNoteEditor({ dialog, form, reference, field, status, save, remove, close }: EditorElements) {
  let id = "";
  let stored: string | undefined;
  let busy = false;
  let canEdit = false;

  function showStatus(message: string, error = false) {
    status.textContent = message;
    status.dataset.state = error ? "error" : "";
  }

  function renderButtons() {
    field.disabled = busy || !canEdit;
    save.disabled = field.disabled || !field.value.trim() || field.value === stored;
    remove.disabled = field.disabled || stored === undefined;
    close.disabled = busy;
  }

  function requestClose(event: Event) {
    if (busy || (field.value !== (stored ?? "") && !window.confirm("Tutup tanpa menyimpan perubahan catatan?"))) {
      event.preventDefault();
      return;
    }
    if (event.type === "click") dialog.close();
  }

  async function updateNote(value: string | undefined) {
    busy = true;
    renderButtons();
    try {
      stored = await writeNote(id, stored, value);
      field.value = stored ?? "";
      showStatus(stored === undefined ? "Catatan dihapus." : "Catatan disimpan.");
    } catch (error) {
      if (error instanceof NoteConflictError) {
        showStatus("Catatan sudah berubah di tab lain. Salin perubahan Anda jika perlu, lalu buka ulang catatan.", true);
      } else {
        showStatus("Perubahan catatan gagal disimpan. Coba lagi.", true);
      }
    } finally {
      busy = false;
      renderButtons();
      field.focus();
    }
  }

  field.oninput = renderButtons;
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!save.disabled && form.reportValidity()) void updateNote(field.value);
  };
  remove.onclick = () => {
    if (!remove.disabled && window.confirm("Hapus catatan pribadi untuk entri ini?")) void updateNote(undefined);
  };
  close.onclick = requestClose;
  dialog.oncancel = requestClose;
  dialog.onclose = () => { if (!dialog.open) field.value = ""; };

  return async (entryId: string, entryReference: string) => {
    id = entryId;
    stored = undefined;
    field.value = "";
    reference.textContent = `Entri dummy ${entryReference}`;
    busy = true;
    canEdit = false;
    showStatus("Memuat catatan…");
    renderButtons();
    dialog.showModal();
    try {
      stored = await readNote(id);
      field.value = stored ?? "";
      canEdit = true;
      showStatus("");
    } catch {
      showStatus("Catatan tidak dapat dibuka. Periksa penyimpanan browser.", true);
    } finally {
      busy = false;
      renderButtons();
      if (canEdit) field.focus();
      else close.focus();
    }
  };
}
