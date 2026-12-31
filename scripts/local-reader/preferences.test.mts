import assert from "node:assert/strict";
import { test } from "node:test";
import {
  defaultReaderPrefs,
  parseReaderPrefs,
  prefsStorageKey,
  readReaderPrefs,
  saveReaderPrefs,
} from "./preferences.mts";

test("parseReaderPrefs validates theme and Arabic font size with safe defaults", () => {
  assert.deepEqual(parseReaderPrefs(null), defaultReaderPrefs);
  assert.deepEqual(parseReaderPrefs("{invalid"), defaultReaderPrefs);
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "xl", theme: "dark" })),
    { arabicSize: "xl", theme: "dark" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "huge", theme: "sepia" })),
    { arabicSize: "md", theme: "sepia" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "sm", theme: "neon" })),
    { arabicSize: "sm", theme: "light" },
  );
});

test("reader preferences persist safely and tolerate blocked storage", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  saveReaderPrefs({ arabicSize: "lg", theme: "sepia" }, storage);
  assert.ok(data.has(prefsStorageKey));
  assert.deepEqual(readReaderPrefs(storage), { arabicSize: "lg", theme: "sepia" });

  const blocked = {
    getItem: () => { throw new Error("blocked"); },
    setItem: () => { throw new Error("blocked"); },
  };
  assert.deepEqual(readReaderPrefs(blocked), defaultReaderPrefs);
  assert.doesNotThrow(() => saveReaderPrefs({ arabicSize: "xl", theme: "dark" }, blocked));
});
