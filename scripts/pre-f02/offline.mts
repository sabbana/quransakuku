import { type DummyManifest, type DummyPack, verifyDummyPack } from "./pack.mts";

const databaseName = "quran-saku-pre-f02-dummy";
const storeName = "packs";
const activeKey = "active";

type StoredPack = { manifest: DummyManifest; bytes: ArrayBuffer };

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function downloadDummyPack(url: string, manifest: DummyManifest): Promise<DummyPack> {
  const expected = { ...manifest };
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Dummy pack download failed (HTTP ${response.status})`);
  const bytes = await response.arrayBuffer();
  const pack = await verifyDummyPack(bytes, expected);

  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const request: IDBRequest<StoredPack | undefined> = store.get(activeKey);
      let versionError: Error | undefined;
      request.onsuccess = () => {
        const current = request.result?.manifest;
        if (current && (current.version > expected.version ||
            (current.version === expected.version && current.sha256 !== expected.sha256))) {
          versionError = new Error("Dummy pack version is older or conflicts with the active version");
          transaction.abort();
          return;
        }
        store.put({ bytes, manifest: expected }, activeKey);
      };
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(versionError ?? transaction.error ?? new Error("Dummy pack update aborted"));
    });
  } finally {
    database.close();
  }
  return pack;
}

export async function readActiveDummyPack(): Promise<DummyPack | undefined> {
  const database = await openDatabase();
  try {
    const stored = await new Promise<StoredPack | undefined>((resolve, reject) => {
      const request: IDBRequest<StoredPack | undefined> = database
        .transaction(storeName).objectStore(storeName).get(activeKey);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return stored && await verifyDummyPack(stored.bytes, stored.manifest);
  } finally {
    database.close();
  }
}
