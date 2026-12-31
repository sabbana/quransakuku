type BookmarkStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const key = (id: string) => `quran-saku:dummy-bookmark:${id}`;

function savedAt(value: string | null): number | undefined {
  if (!value?.startsWith("saved-at:")) return undefined;
  const time = Number(value.slice("saved-at:".length));
  return Number.isSafeInteger(time) && time > 0 && time <= 8.64e15 ? time : undefined;
}

function isBookmark(value: string | null): boolean {
  return value === "1" || savedAt(value) !== undefined;
}

export function bookmarkSavedAt(id: string, storage: BookmarkStorage): number | undefined {
  return savedAt(storage.getItem(key(id)));
}

export function bookmarkedEntries<T extends { id: string }>(entries: T[], storage: BookmarkStorage) {
  return entries.filter((entry) => isBookmark(storage.getItem(key(entry.id))));
}

export function toggleBookmark(id: string, storage: BookmarkStorage): boolean {
  if (isBookmark(storage.getItem(key(id)))) {
    storage.removeItem(key(id));
    return false;
  }
  storage.setItem(key(id), `saved-at:${Date.now()}`);
  return true;
}

export function importBookmarks(
  bookmarks: { id: string; at?: number }[],
  storage: BookmarkStorage,
  expected?: ReadonlyMap<string, { at?: number } | undefined>,
): void {
  if (expected) {
    for (const { id } of bookmarks) {
      const current = storage.getItem(key(id));
      const previous = expected.get(id);
      if (previous ? !isBookmark(current) || savedAt(current) !== previous.at : isBookmark(current)) {
        throw new Error("Bookmark changed after preview");
      }
    }
  }
  for (const { id, at } of bookmarks) {
    const current = storage.getItem(key(id));
    if (expected || !isBookmark(current)) {
      storage.setItem(key(id), at === undefined ? "1" : `saved-at:${at}`);
    }
  }
}
