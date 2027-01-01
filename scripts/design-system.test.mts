import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  DEFAULT_THEME_PREFS,
  parseThemePrefs,
  resolveColorMode,
  THEME_INIT_SCRIPT,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
} from "../app/lib/theme.ts";

const docsTokensUrl = new URL("../docs/design-system/tokens.css", import.meta.url);
const appTokensUrl = new URL("../app/styles/tokens.css", import.meta.url);
const componentsCssUrl = new URL("../app/styles/components.css", import.meta.url);
const appStylesUrl = new URL("../app/styles.css", import.meta.url);
const appDirUrl = new URL("../app/", import.meta.url);
const componentsDirUrl = new URL("../app/components/", import.meta.url);

const docsTokensCss = readFileSync(docsTokensUrl, "utf8");
const appTokensCss = readFileSync(appTokensUrl, "utf8");
const componentsCss = readFileSync(componentsCssUrl, "utf8");
const appStylesCss = readFileSync(appStylesUrl, "utf8");

function parseBlockVars(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
  assert.ok(match, `Missing CSS block for ${selector}`);
  const vars: Record<string, string> = {};
  for (const [, name, value] of match[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[name] = value.trim();
  }
  return vars;
}

function tryParseBlockVars(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
  if (!match) return {};
  const vars: Record<string, string> = {};
  for (const [, name, value] of match[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[name] = value.trim();
  }
  return vars;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  assert.match(clean, /^[0-9a-f]{6}$/i, `Expected 6-digit hex color, got ${hex}`);
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(first: string, second: string): number {
  const l1 = relativeLuminance(first);
  const l2 = relativeLuminance(second);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function collectFiles(dirUrl: URL, extensions: readonly string[]): URL[] {
  const found: URL[] = [];
  for (const entry of readdirSync(dirUrl, { withFileTypes: true })) {
    const entryUrl = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dirUrl);
    if (entry.isDirectory()) {
      found.push(...collectFiles(entryUrl, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      found.push(entryUrl);
    }
  }
  return found;
}

test("app/styles/tokens.css matches docs/design-system/tokens.css exactly", () => {
  assert.equal(appTokensCss, docsTokensCss);
});

test("design tokens define spacing, type, radii, z-index, motion scales and >=48px tap target", () => {
  const root = parseBlockVars(appTokensCss, ":root");
  for (const token of [
    "--space-1",
    "--space-2",
    "--space-3",
    "--space-4",
    "--space-5",
    "--space-6",
    "--space-8",
    "--space-12",
    "--space-16",
    "--type-display",
    "--type-section",
    "--type-heading",
    "--type-body",
    "--type-ui",
    "--type-small",
    "--type-micro",
    "--radius-sm",
    "--radius",
    "--radius-lg",
    "--radius-pill",
    "--tap",
    "--z-base",
    "--z-sticky",
    "--z-nav",
    "--z-overlay",
    "--z-dialog",
    "--z-toast",
    "--motion-fast",
    "--motion-base",
    "--ease-out",
  ]) {
    assert.ok(root[token], `Missing required token ${token}`);
  }
  const tapPx = Number.parseFloat(root["--tap"]);
  assert.ok(
    root["--tap"].endsWith("px") && tapPx >= 48,
    `Expected --tap >= 48px, got ${root["--tap"]}`,
  );
});

test("all 12 palettes (6 themes × light & dark) pass WCAG 2.2 AA (>= 4.5:1) across 15 semantic pairs", () => {
  const root = parseBlockVars(appTokensCss, ":root");
  const themes = THEME_OPTIONS.map((option) => option.id);
  const modes = ["light", "dark"] as const;

  const pairs: readonly (readonly [string, string])[] = [
    ["--ink", "--canvas"],
    ["--ink", "--surface"],
    ["--ink", "--surface-muted"],
    ["--ink-secondary", "--canvas"],
    ["--ink-secondary", "--surface"],
    ["--ink-secondary", "--surface-muted"],
    ["--primary", "--canvas"],
    ["--primary", "--surface"],
    ["--primary", "--surface-muted"],
    ["--on-primary", "--primary"],
    ["--accent", "--accent-bg"],
    ["--danger", "--surface"],
    ["--danger", "--danger-bg"],
    ["--success", "--surface"],
    ["--success", "--success-bg"],
  ];

  let checked = 0;
  for (const theme of themes) {
    const themeBase = tryParseBlockVars(appTokensCss, `:root[data-theme="${theme}"]`);
    for (const mode of modes) {
      const modeOverride = tryParseBlockVars(
        appTokensCss,
        `:root[data-theme="${theme}"][data-color-mode="${mode}"]`,
      );
      const resolved = { ...root, ...themeBase, ...modeOverride };
      for (const [fg, bg] of pairs) {
        const fgVal = resolved[fg];
        const bgVal = resolved[bg];
        assert.ok(fgVal && bgVal, `Missing ${fg} or ${bg} in ${theme}/${mode}`);
        const ratio = contrastRatio(fgVal, bgVal);
        assert.ok(
          ratio >= 4.5,
          `${theme} (${mode}) contrast failed for ${fg} (${fgVal}) on ${bg} (${bgVal}): ${ratio.toFixed(2)}:1`,
        );
        checked += 1;
      }
    }
  }
  assert.equal(checked, 180, `Expected 180 palette contrast checks, ran ${checked}`);
});

test("application styles, pages and components contain zero hardcoded colors", () => {
  const componentFiles = collectFiles(componentsDirUrl, [".tsx"]);
  const pageFiles = collectFiles(appDirUrl, [".tsx"]).filter((url) =>
    url.pathname.endsWith("/page.tsx"),
  );
  assert.ok(componentFiles.length >= 13, "Expected shared UI components in app/components/");
  assert.ok(pageFiles.length >= 6, "Expected /, /quran, /quran/baca, /explore, /library, /settings pages");

  const targets: readonly URL[] = [
    appStylesUrl,
    componentsCssUrl,
    ...pageFiles,
    ...componentFiles,
  ];

  const colorPatterns = [
    /#[0-9a-fA-F]{3,8}\b/,
    /\brgba?\s*\(/i,
    /\bhsla?\s*\(/i,
  ];

  for (const fileUrl of targets) {
    const content = readFileSync(fileUrl, "utf8");
    for (const pattern of colorPatterns) {
      const match = content.match(pattern);
      assert.equal(
        match,
        null,
        `Hardcoded color "${match?.[0]}" found in ${fileUrl.pathname}`,
      );
    }
  }
});

test("reduced-motion safeguards exist and app/ uses no external Google Fonts CDN", () => {
  for (const [name, css] of [
    ["app/styles/tokens.css", appTokensCss],
    ["app/styles/components.css", componentsCss],
    ["app/styles.css", appStylesCss],
  ] as const) {
    assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/, `Missing reduced-motion block in ${name}`);
  }

  for (const fileUrl of collectFiles(appDirUrl, [".ts", ".tsx", ".css"])) {
    const content = readFileSync(fileUrl, "utf8");
    assert.doesNotMatch(
      content,
      /fonts\.googleapis\.com|fonts\.gstatic\.com/i,
      `External Google Fonts CDN reference found in ${fileUrl.pathname}`,
    );
  }
});

test("theme helpers validate stored prefs and resolve light/dark/system modes safely", () => {
  assert.deepEqual(parseThemePrefs(null), DEFAULT_THEME_PREFS);
  assert.deepEqual(parseThemePrefs(""), DEFAULT_THEME_PREFS);
  assert.deepEqual(parseThemePrefs("{bad json"), DEFAULT_THEME_PREFS);
  assert.deepEqual(parseThemePrefs("[]"), DEFAULT_THEME_PREFS);
  assert.deepEqual(parseThemePrefs('"sakinah"'), DEFAULT_THEME_PREFS);
  assert.deepEqual(
    parseThemePrefs(JSON.stringify({ theme: "unknown", colorMode: "neon" })),
    DEFAULT_THEME_PREFS,
  );
  assert.deepEqual(
    parseThemePrefs(JSON.stringify({ theme: "ocean-mist", colorMode: "dark" })),
    { theme: "ocean-mist", colorMode: "dark" },
  );
  assert.deepEqual(
    parseThemePrefs(JSON.stringify({ theme: "midnight-emerald", colorMode: "invalid" })),
    { theme: "midnight-emerald", colorMode: "system" },
  );

  assert.equal(resolveColorMode("sakinah", "system", false), "light");
  assert.equal(resolveColorMode("sakinah", "system", true), "dark");
  assert.equal(resolveColorMode("sakinah", "dark", false), "dark");
  assert.equal(resolveColorMode("sakinah", "light", true), "light");
  assert.equal(resolveColorMode("midnight-emerald", "system", false), "dark");
  assert.equal(resolveColorMode("midnight-emerald", "system", true), "dark");
  assert.equal(resolveColorMode("midnight-emerald", "light", true), "light");

  assert.ok(THEME_INIT_SCRIPT.includes(THEME_STORAGE_KEY));
  for (const option of THEME_OPTIONS) {
    assert.ok(
      THEME_INIT_SCRIPT.includes(option.id),
      `THEME_INIT_SCRIPT missing theme id ${option.id}`,
    );
  }
  assert.match(THEME_INIT_SCRIPT, /try\{.*\}catch\(/);
});
