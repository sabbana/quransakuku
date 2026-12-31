---
name: design-system-review
description: Audit UI implementations, pull requests, and design prototypes for Qur’an Saku against semantic tokens, WCAG 2.2 AA contrast, RTL Arabic typography, mobile thumb-zone ergonomics, Quran integrity, and anti-clutter criteria.
---

# Design System Review Skill — Qur’an Saku

Use this checklist to review any UI change or prototype before approval or merge.

## 1. Automated & Static Audit
- **Hardcoded colors:** Grep changed component files (excluding `tokens.css`) for `#([0-9a-fA-F]{3,8})\b`, `rgb(`, `hsl(` — flag every occurrence as a token violation.
- **Inline styles & anti-patterns:** Flag unnecessary inline `style=""` attributes, `alert()`/`confirm()` misuse in final UI, `!important`, and non-logical directional CSS (`left`/`right` where `inline-start`/`inline-end` applies).
- **External assets:** Verify no Google Fonts CDN, third-party analytics, tracking scripts, or unverified embedded base64 reference images enter application bundles or `out/`.
- **Test harness:** Confirm `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test` pass (including contrast ratio >= `4.5:1` across all enabled themes and light/dark modes).

## 2. Visual, UX & Accessibility Audit
- **Checklist:** Walk through `docs/design-system/ui-acceptance-criteria.md` section by section.
- **Hierarchy & restraint:** Check that Arabic scripture leads visually, nested cards/decorative pills/gradients are absent, and Read/Watch/Learn switching keeps the exact canonical `edition:surah:ayah` anchor.
- **Mobile & thumb zone:** Inspect screenshots at `320px`, `390px`, `768px`, and `1280px` — confirm zero horizontal overflow, bottom navigation/toolbar safe-area clearance, bottom sheets, and `>= 48px` touch targets.
- **Arabic & Quran integrity:** Verify `lang="ar" dir="rtl"`, verified font loading (no clipped harakat/diacritics), `1:1` / `2:1` / `9:1` / `95:1` Basmala accuracy, zero text baked into media frames, and honest unavailable states for unpublished Watch/Learn content.
- **A11y:** Verify keyboard tab order, visible focus rings, `<dialog>` focus trap + `Escape`, `aria-pressed`/`aria-selected`/`aria-current`, 200% zoom, and `prefers-reduced-motion: reduce`.

## 3. Review Output Format
Report concise findings grouped by severity:
- **Blocker (must fix):** Quran integrity, hardcoded theme color, WCAG AA contrast fail, broken RTL/Basmala, missing focus trap/autoplay, unverified media/font license, or leaked `.local-corpus/` artifact.
- **Important (should fix):** Missing state (empty/error/loading/offline), thumb-zone ergonomics, non-logical CSS, or undocumented new component pattern.
- **Note / Pending owner decision:** Flag any conflict with **D01–D10** instead of silently overriding project decisions.
