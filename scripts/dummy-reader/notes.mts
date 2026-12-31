const databaseName = "quran-saku-dummy-notes";
const storeName = "notes";

export class NoteConflictError extends Error {}

type NoteRecord = { text: string; at?: number };

function noteRecord(value: string | NoteRecord | undefined): NoteRecord | undefined {
  if (typeof value === "string") return { text: value };
  return typeof value?.text === "string" ? value : undefined;
}

function openNotes(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function accessNote(id: string, change?: { previous: string | undefined; value: string | undefined }) {
  const db = await openNotes();
  try {
    return await new Promise<string | undefined>((resolve, reject) => {
      const transaction = db.transaction(storeName, change ? "readwrite" : "readonly");
      const store = transaction.objectStore(storeName);
      const request: IDBRequest<string | NoteRecord | undefined> = store.get(id);
      let conflict = false;
      request.onsuccess = () => {
        if (!change) return;
        if (noteRecord(request.result)?.text !== change.previous) {
          conflict = true;
          transaction.abort();
        } else if (change.value === undefined) {
          store.delete(id);
        } else {
          store.put({ text: change.value, at: Date.now() }, id);
        }
      };
      transaction.oncomplete = () => resolve(change ? change.value : noteRecord(request.result)?.text);
      transaction.onabort = () => reject(conflict ? new NoteConflictError() : transaction.error ?? new Error("Note transaction aborted"));
    });
  } finally {
    db.close();
  }
}

export const readNote = (id: string) => accessNote(id);
export const writeNote = (id: string, previous: string | undefined, value: string | undefined) =>
  accessNote(id, { previous, value });

export async function readNotes(ids: string[]): Promise<Map<string, NoteRecord>> {
  const db = await openNotes();
  try {
    return await new Promise((resolve, reject) => {
      const notes = new Map<string, NoteRecord>();
      const transaction = db.transaction(storeName, "readonly");
      const store = transaction.objectStore(storeName);
      for (const id of ids) {
        const request: IDBRequest<string | NoteRecord | undefined> = store.get(id);
        request.onsuccess = () => {
          const note = noteRecord(request.result);
          if (note) notes.set(id, note);
        };
      }
      transaction.oncomplete = () => resolve(notes);
      transaction.onabort = () => reject(transaction.error ?? new Error("Note list transaction aborted"));
    });
  } finally {
    db.close();
  }
}

export async function importNotes(
  notes: (NoteRecord & { id: string })[],
  expected?: ReadonlyMap<string, NoteRecord | undefined>,
): Promise<void> {
  if (notes.length === 0) return;
  const db = await openNotes();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      for (const { id, text, at } of notes) {
        const request: IDBRequest<string | NoteRecord | undefined> = store.get(id);
        request.onsuccess = () => {
          if (!expected) {
            if (request.result === undefined) store.add({ text, at }, id);
            return;
          }
          const previous = expected.get(id);
          const current = noteRecord(request.result);
          if (previous
            ? current?.text !== previous.text || current?.at !== previous.at
            : request.result !== undefined) {
            transaction.abort();
            return;
          }
          store.put({ text, at }, id);
        };
      }
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error("Note import transaction aborted"));
    });
  } finally {
    db.close();
  }
}
