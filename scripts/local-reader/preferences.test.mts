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

test("parseReaderPrefs validates theme, Arabic font and font size with safe defaults", () => {
  assert.deepEqual(parseReaderPrefs(null), defaultReaderPrefs);
  assert.deepEqual(parseReaderPrefs("{invalid"), defaultReaderPrefs);
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "xl", arabicFont: "scheherazade", theme: "dark" })),
    { arabicSize: "xl", arabicFont: "scheherazade", theme: "dark" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "huge", arabicFont: "comic", theme: "sepia" })),
    { arabicSize: "md", arabicFont: "amiri", theme: "sepia" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "sm", arabicFont: "noto", theme: "neon" })),
    { arabicSize: "sm", arabicFont: "noto", theme: "light" },
  );
});

test("reader preferences persist safely and tolerate blocked storage", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  saveReaderPrefs({ arabicSize: "lg", arabicFont: "system", theme: "sepia" }, storage);
  assert.ok(data.has(prefsStorageKey));
  assert.deepEqual(readReaderPrefs(storage), { arabicSize: "lg", arabicFont: "system", theme: "sepia" });

  const blocked = {
    getItem: () => { throw new Error("blocked"); },
    setItem: () => { throw new Error("blocked"); },
  };
  assert.deepEqual(readReaderPrefs(blocked), defaultReaderPrefs);
  assert.doesNotThrow(() => saveReaderPrefs({ arabicSize: "xl", arabicFont: "amiri", theme: "dark" }, blocked));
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
