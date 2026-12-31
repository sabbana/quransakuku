import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyReaderPrefs,
  colorModeLabel,
  cycleColorMode,
  cycleReaderTheme,
  defaultReaderPrefs,
  parseReaderPrefs,
  prefsStorageKey,
  readReaderPrefs,
  resolveColorMode,
  saveReaderPrefs,
  stepArabicSize,
  themeLabel,
} from "./preferences.mts";

test("parseReaderPrefs validates 6 themes, color modes, Arabic font and size with legacy migration", () => {
  assert.deepEqual(parseReaderPrefs(null), defaultReaderPrefs);
  assert.deepEqual(parseReaderPrefs("{invalid"), defaultReaderPrefs);
  assert.deepEqual(
    parseReaderPrefs(
      JSON.stringify({
        arabicSize: "xl",
        arabicFont: "scheherazade",
        theme: "ocean-mist",
        colorMode: "dark",
      }),
    ),
    { arabicSize: "xl", arabicFont: "scheherazade", theme: "ocean-mist", colorMode: "dark" },
  );
  // Legacy theme migration from pre-Milestone C prefs
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "md", arabicFont: "amiri", theme: "sepia" })),
    { arabicSize: "md", arabicFont: "amiri", theme: "sandstone", colorMode: "light" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "lg", arabicFont: "noto", theme: "dark" })),
    { arabicSize: "lg", arabicFont: "noto", theme: "sakinah", colorMode: "dark" },
  );
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "sm", arabicFont: "amiri", theme: "light" })),
    { arabicSize: "sm", arabicFont: "amiri", theme: "sakinah", colorMode: "light" },
  );
  // Explicit colorMode overrides legacy fallback
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ theme: "sepia", colorMode: "dark" })),
    { arabicSize: "md", arabicFont: "amiri", theme: "sandstone", colorMode: "dark" },
  );
  // Invalid values fall back safely
  assert.deepEqual(
    parseReaderPrefs(JSON.stringify({ arabicSize: "huge", arabicFont: "comic", theme: "neon", colorMode: "auto" })),
    defaultReaderPrefs,
  );
});

test("resolveColorMode and applyReaderPrefs handle dark-first midnight-emerald and system mode", () => {
  assert.equal(resolveColorMode("sakinah", "system", false), "light");
  assert.equal(resolveColorMode("sakinah", "system", true), "dark");
  assert.equal(resolveColorMode("midnight-emerald", "system", false), "dark");
  assert.equal(resolveColorMode("midnight-emerald", "system", true), "dark");
  assert.equal(resolveColorMode("midnight-emerald", "light", true), "light");
  assert.equal(resolveColorMode("sandstone", "dark", false), "dark");

  const fakeRoot = { dataset: {} as Record<string, string> } as unknown as HTMLElement;
  const resolved = applyReaderPrefs(
    { arabicSize: "lg", arabicFont: "noto", theme: "pearl-mauve", colorMode: "system" },
    fakeRoot,
    true,
  );
  assert.equal(resolved, "dark");
  assert.deepEqual(fakeRoot.dataset, {
    theme: "pearl-mauve",
    colorMode: "dark",
    arabicSize: "lg",
    arabicFont: "noto",
  });
});

test("reader preferences persist safely and tolerate blocked storage", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
  saveReaderPrefs(
    { arabicSize: "lg", arabicFont: "system", theme: "olive-garden", colorMode: "light" },
    storage,
  );
  assert.ok(data.has(prefsStorageKey));
  assert.deepEqual(readReaderPrefs(storage), {
    arabicSize: "lg",
    arabicFont: "system",
    theme: "olive-garden",
    colorMode: "light",
  });

  const blocked = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
  assert.deepEqual(readReaderPrefs(blocked), defaultReaderPrefs);
  assert.doesNotThrow(() =>
    saveReaderPrefs({ arabicSize: "xl", arabicFont: "amiri", theme: "sakinah", colorMode: "dark" }, blocked),
  );
});

test("stepArabicSize, cycleColorMode and cycleReaderTheme respect boundaries and order", () => {
  assert.equal(stepArabicSize("sm", -1), "sm");
  assert.equal(stepArabicSize("sm", 1), "md");
  assert.equal(stepArabicSize("lg", 1), "xl");
  assert.equal(stepArabicSize("xl", 1), "xl");

  assert.equal(cycleColorMode("system"), "light");
  assert.equal(cycleColorMode("light"), "dark");
  assert.equal(cycleColorMode("dark"), "system");
  assert.equal(colorModeLabel("system"), "Sistem");

  assert.equal(cycleReaderTheme("sakinah"), "sandstone");
  assert.equal(cycleReaderTheme("sandstone"), "olive-garden");
  assert.equal(cycleReaderTheme("olive-garden"), "ocean-mist");
  assert.equal(cycleReaderTheme("ocean-mist"), "pearl-mauve");
  assert.equal(cycleReaderTheme("pearl-mauve"), "midnight-emerald");
  assert.equal(cycleReaderTheme("midnight-emerald"), "sakinah");
  assert.equal(themeLabel("sandstone"), "Sandstone");
  assert.equal(themeLabel("midnight-emerald"), "Midnight Emerald");
});
