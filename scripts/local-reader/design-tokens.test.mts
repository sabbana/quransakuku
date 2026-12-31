import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const readerCss = readFileSync(new URL("./reader.css", import.meta.url), "utf8");
const shellCss = readFileSync(new URL("../../app/styles.css", import.meta.url), "utf8");

function parseBlockVars(css: string, selectorPattern: RegExp): Record<string, string> {
  const match = css.match(selectorPattern);
  assert.ok(match, `Missing CSS block matching ${selectorPattern}`);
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
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test("reader CSS defines spacing scale, type scale, motion tokens and >=48px tap targets", () => {
  const root = parseBlockVars(readerCss, /:root\s*\{([^}]+)\}/);
  for (const token of [
    "--space-1", "--space-2", "--space-3", "--space-4",
    "--space-5", "--space-6", "--space-8", "--space-12",
    "--type-display", "--type-section", "--type-body", "--type-small", "--type-micro",
    "--radius-sm", "--radius", "--radius-lg",
    "--tap", "--motion-fast", "--motion-base", "--ease-out",
  ]) {
    assert.ok(root[token], `Missing required token ${token}`);
  }
  const tapPx = Number.parseFloat(root["--tap"]);
  assert.ok(root["--tap"].endsWith("px") && tapPx >= 48, `Expected --tap >= 48px, got ${root["--tap"]}`);
});

test("reader CSS themes (light, sepia, dark) meet WCAG AA 4.5:1 contrast", () => {
  const light = parseBlockVars(readerCss, /:root\s*\{([^}]+)\}/);
  const sepia = parseBlockVars(readerCss, /:root\[data-theme="sepia"\]\s*\{([^}]+)\}/);
  const dark = parseBlockVars(readerCss, /:root\[data-theme="dark"\]\s*\{([^}]+)\}/);

  const pairs: [string, string][] = [
    ["--ink", "--canvas"],
    ["--ink", "--surface"],
    ["--ink", "--selected"],
    ["--muted", "--canvas"],
    ["--muted", "--surface"],
    ["--muted", "--selected"],
    ["--action-ink", "--action"],
    ["--action", "--surface"],
    ["--action", "--selected"],
    ["--notice-ink", "--notice-bg"],
    ["--error-ink", "--surface"],
    ["--error-ink", "--error-bg"],
    ["--success-ink", "--success-bg"],
  ];

  for (const [themeName, tokens] of [["light", light], ["sepia", sepia], ["dark", dark]] as const) {
    for (const [fg, bg] of pairs) {
      const ratio = contrastRatio(tokens[fg], tokens[bg]);
      assert.ok(
        ratio >= 4.5,
        `${themeName} contrast failed for ${fg} (${tokens[fg]}) on ${bg} (${tokens[bg]}): ${ratio.toFixed(2)}:1`,
      );
    }
  }
});

test("reader CSS implements mobile thumb zone, bottom sheets and reduced-motion safeguards", () => {
  const mobileMatch = readerCss.match(/@media \(max-width:\s*40rem\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileMatch, "Missing mobile thumb-zone media query");
  const mobileBlock = mobileMatch[1];
  assert.match(mobileBlock, /\.quick-toolbar\s*\{[^}]*position:\s*fixed;/);
  assert.match(mobileBlock, /safe-area-inset-bottom/);
  assert.match(mobileBlock, /dialog\s*\{[^}]*margin:\s*auto 0 0;/);

  const reducedMatch = readerCss.match(/@media \(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedMatch, "Missing prefers-reduced-motion block");
  const reducedBlock = reducedMatch[1];
  assert.match(reducedBlock, /transition:\s*none;/);
  assert.match(reducedBlock, /animation:\s*none;/);
  assert.match(reducedBlock, /transform:\s*none;/);
});

test("public shell CSS maintains WCAG AA contrast and reduced-motion safeguards", () => {
  const root = parseBlockVars(shellCss, /:root\s*\{([^}]+)\}/);
  for (const [fg, bg] of [
    ["--ink", "--canvas"],
    ["--ink", "--surface"],
    ["--muted", "--canvas"],
    ["--muted", "--surface"],
    ["--action", "--canvas"],
    ["--action", "--selected"],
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
