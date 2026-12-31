import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const readerCss = readFileSync(new URL("./reader.css", import.meta.url), "utf8");
const shellTokensCss = readFileSync(new URL("../../app/styles/tokens.css", import.meta.url), "utf8");
const shellCss = readFileSync(new URL("../../app/styles.css", import.meta.url), "utf8");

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

test("reader CSS consumes shared tokens with zero hardcoded colors and links /tokens.css", () => {
  const indexHtml = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const libraryHtml = readFileSync(new URL("./library.html", import.meta.url), "utf8");
  assert.match(indexHtml, /<link rel="stylesheet" href="\/tokens\.css">/);
  assert.match(libraryHtml, /<link rel="stylesheet" href="\/tokens\.css">/);

  for (const pattern of [/#[0-9a-fA-F]{3,8}\b/, /\brgba?\s*\(/i, /\bhsla?\s*\(/i]) {
    const match = readerCss.match(pattern);
    assert.equal(match, null, `Hardcoded color "${match?.[0]}" found in reader.css`);
  }

  const root = parseBlockVars(shellTokensCss, ":root");
  const tapPx = Number.parseFloat(root["--tap"]);
  assert.ok(root["--tap"].endsWith("px") && tapPx >= 48, `Expected --tap >= 48px, got ${root["--tap"]}`);
});

test("shared tokens across all 12 reader palettes meet WCAG AA 4.5:1 contrast", () => {
  const root = parseBlockVars(shellTokensCss, ":root");
  const themes = [
    "sakinah",
    "sandstone",
    "olive-garden",
    "ocean-mist",
    "pearl-mauve",
    "midnight-emerald",
  ] as const;

  const pairs: readonly (readonly [string, string])[] = [
    ["--ink", "--canvas"],
    ["--ink", "--surface"],
    ["--ink", "--surface-muted"],
    ["--ink-secondary", "--canvas"],
    ["--ink-secondary", "--surface"],
    ["--ink-secondary", "--surface-muted"],
    ["--on-primary", "--primary"],
    ["--primary", "--surface"],
    ["--primary", "--surface-muted"],
    ["--accent", "--accent-bg"],
    ["--danger", "--surface"],
    ["--danger", "--danger-bg"],
    ["--success", "--success-bg"],
  ];

  for (const theme of themes) {
    const base = tryParseBlockVars(shellTokensCss, `:root[data-theme="${theme}"]`);
    for (const mode of ["light", "dark"] as const) {
      const override = tryParseBlockVars(
        shellTokensCss,
        `:root[data-theme="${theme}"][data-color-mode="${mode}"]`,
      );
      const resolved = { ...root, ...base, ...override };
      for (const [fg, bg] of pairs) {
        const ratio = contrastRatio(resolved[fg], resolved[bg]);
        assert.ok(
          ratio >= 4.5,
          `${theme}/${mode} contrast failed for ${fg} (${resolved[fg]}) on ${bg} (${resolved[bg]}): ${ratio.toFixed(2)}:1`,
        );
      }
    }
  }
});

test("reader CSS implements mobile thumb zone, bottom sheets and reduced-motion safeguards", () => {
  const mobileMatch = readerCss.match(/@media \(max-width:\s*40rem\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileMatch, "Missing mobile thumb-zone media query");
  const mobileBlock = mobileMatch[1];
  assert.match(mobileBlock, /\.quick-toolbar\s*\{[^}]*position:\s*fixed;/);
  assert.match(mobileBlock, /--safe-bottom/);
  assert.match(mobileBlock, /dialog\s*\{[^}]*margin:\s*auto 0 0;/);

  const reducedMatch = readerCss.match(/@media \(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedMatch, "Missing prefers-reduced-motion block");
  const reducedBlock = reducedMatch[1];
  assert.match(reducedBlock, /transition:\s*none;/);
  assert.match(reducedBlock, /animation:\s*none;/);
  assert.match(reducedBlock, /transform:\s*none;/);
});

test("public shell CSS maintains WCAG AA contrast and reduced-motion safeguards", () => {
  const root = parseBlockVars(shellTokensCss, ":root");
  for (const [fg, bg] of [
    ["--ink", "--canvas"],
    ["--ink", "--surface"],
    ["--ink-secondary", "--canvas"],
    ["--ink-secondary", "--surface"],
    ["--primary", "--canvas"],
    ["--primary", "--surface-muted"],
  ] as const) {
    const ratio = contrastRatio(root[fg], root[bg]);
    assert.ok(ratio >= 4.5, `Shell contrast failed for ${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
  }
  assert.match(shellCss, /@media \(prefers-reduced-motion:\s*reduce\)/);
});

test("self-hosted Arabic fonts include SIL OFL 1.1 notices and use no external CDN", () => {
  const indexHtml = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  assert.doesNotMatch(readerCss, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.doesNotMatch(indexHtml, /fonts\.googleapis\.com|fonts\.gstatic\.com/);

  for (const [fontFile, licenseFile] of [
    ["fonts/Amiri-Regular.ttf", "fonts/Amiri-OFL.txt"],
    ["fonts/ScheherazadeNew-Regular.ttf", "fonts/ScheherazadeNew-OFL.txt"],
    ["fonts/NotoNaskhArabic.ttf", "fonts/NotoNaskhArabic-OFL.txt"],
  ] as const) {
    const fontBytes = readFileSync(new URL(`./${fontFile}`, import.meta.url));
    assert.ok(fontBytes.byteLength > 50_000, `Expected valid font binary for ${fontFile}`);
    const licenseText = readFileSync(new URL(`./${licenseFile}`, import.meta.url), "utf8");
    assert.match(licenseText, /SIL Open Font License, Version 1\.1/);
  }
});
