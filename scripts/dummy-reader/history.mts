import type { Mode } from "./navigation.mts";

const databaseName = "quran-saku-dummy-history";
const storeName = "history";
export const historyLimit = 30;

export type Visit = { id: string; mode: Mode; at: number };

export function addHistoryVisit(history: Visit[], visit: Visit): Visit[] {
  return [visit, ...history.filter((item) => item.id !== visit.id)].slice(0, historyLimit);
}

export function mergeHistory(local: Visit[], imported: Visit[], replace?: ReadonlySet<string>): Visit[] {
  const visits = new Map(local.map((visit) => [visit.id, visit]));
  for (const visit of imported) {
    const current = visits.get(visit.id);
    if (!current || replace?.has(visit.id) || current.at < visit.at) visits.set(visit.id, visit);
  }
  return Array.from(visits.values()).sort((first, second) => second.at - first.at).slice(0, historyLimit);
}

function openHistory(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function accessHistory(
  edition: string,
  update?: (history: Visit[]) => Visit[],
): Promise<Visit[]> {
  const db = await openHistory();
  try {
    return await new Promise<Visit[]>((resolve, reject) => {
      const transaction = db.transaction(storeName, update ? "readwrite" : "readonly");
      const store = transaction.objectStore(storeName);
      const request: IDBRequest<Visit[] | undefined> = store.get(edition);
      let history: Visit[] = [];
      let failure: unknown;
      request.onsuccess = () => {
        history = request.result ?? [];
        if (!update) return;
        try {
          history = update(history);
        } catch (error) {
          failure = error;
          transaction.abort();
          return;
        }
        if (history.length) store.put(history, edition);
        else store.delete(edition);
      };
      transaction.oncomplete = () => resolve(history);
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error("History transaction aborted"));
    });
  } finally {
    db.close();
  }
}

export const readHistory = (edition: string) => accessHistory(edition);
export const recordHistory = (edition: string, id: string, mode: Mode) =>
  accessHistory(edition, (history) => addHistoryVisit(history, { id, mode, at: Date.now() }));
export const clearHistory = (edition: string) => accessHistory(edition, () => []);
export const importHistory = (edition: string, visits: Visit[], options?: { expected: Visit[]; replace: ReadonlySet<string> }) =>
  accessHistory(edition, (history) => {
    if (options && JSON.stringify(history) !== JSON.stringify(options.expected)) {
      throw new Error("History changed after preview");
    }
    return mergeHistory(history, visits, options?.replace);
  });
