import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cycleReaderTheme,
  defaultReaderPrefs,
  parseReaderPrefs,
  prefsStorageKey,
  readReaderPrefs,
  saveReaderPrefs,
  stepArabicSize,
  themeLabel,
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

test("stepArabicSize and cycleReaderTheme respect boundaries and order", () => {
  assert.equal(stepArabicSize("sm", -1), "sm");
  assert.equal(stepArabicSize("sm", 1), "md");
  assert.equal(stepArabicSize("lg", 1), "xl");
  assert.equal(stepArabicSize("xl", 1), "xl");
  assert.equal(cycleReaderTheme("light"), "sepia");
  assert.equal(cycleReaderTheme("sepia"), "dark");
  assert.equal(cycleReaderTheme("dark"), "light");
  assert.equal(themeLabel("sepia"), "Sepia");
});
