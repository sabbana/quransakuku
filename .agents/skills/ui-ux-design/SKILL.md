---
name: ui-ux-design
description: Design and implement UI/UX for Qur’an Saku following the approved design system, semantic tokens, WCAG 2.2 AA accessibility, mobile thumb-zone ergonomics, RTL Arabic typography, and Quran integrity rules.
---

# UI/UX Design Skill — Qur’an Saku

Follow this procedure before implementing or modifying any user interface (`app/`, shared components, or reader prototypes):

## 1. Read First (Mandatory)
1. `AGENTS.md`, `docs/decisions.md`, `docs/product/requirements.md`, and `docs/product/business-rules.md`.
2. `docs/design-system/Quran_Saku_Design_System.md`, `design-principles.md`, `tokens.md`, `tokens.css`, `component-guidelines.md`, `screen-specifications.md`, and `ui-acceptance-criteria.md`.
3. Inspect `docs/design-system/references/Quran_Saku_UI_Prototype.html` as **visual reference only** — never copy its inline styles, `alert()`, hardcoded colors, or embedded reference PNG into production code.

## 2. Design & Implementation Rules
- **Reuse first:** Use existing shared components before introducing new ones. Document any new pattern in `component-guidelines.md`.
- **Semantic tokens only:** Consume CSS variables (`--canvas`, `--surface`, `--surface-muted`, `--ink`, `--ink-secondary`, `--primary`, `--on-primary`, `--accent-*`, `--danger-*`, `--success-*`, `--space-*`, `--type-*`, `--radius-*`, `--tap`, `--motion-*`). **Never** hardcode `#hex`, `rgb()`, or `hsl()` colors inside component files.
- **Theming:** Support `light`, `dark`, `system` (`prefers-color-scheme`), and user-selected approved themes without flash of wrong theme; persist locally with safe validation fallback.
- **Mobile-first & thumb zone:** Design from `320px` upward; anchor frequent mobile controls to the bottom edge with `env(safe-area-inset-bottom)`; use bottom sheets for narrow-screen dialogs; keep touch targets `>= 48px`; avoid horizontal scroll.
- **Arabic RTL & Quran integrity:** Always set `lang="ar" dir="rtl"`, `letter-spacing: 0`, generous line-height (`1.95–2.25`), and logical CSS properties (`inline-start`/`inline-end`). Keep canonical verse text immutable and verbatim; use display-only lossless Basmala separation; keep translation/tafsir/science/reflection/visuals distinct.
- **Honest restraint:** No ads, paywalls, forced login, forced autoplay, tracking, engagement ranking, excessive cards, decorative gradients, or invented religious content. Show honest unavailable states for unpublished Watch/Learn content.
- **Micro-interactions:** Use subtle `140–200 ms` eased feedback, hover tints inside `@media (hover: hover)`, clear focus rings (`>= 2px` + offset), and disable transitions/animations/transforms under `prefers-reduced-motion: reduce`.

## 3. Verification Before Done
1. Run `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test` (including design-token/contrast/OFL/isolation checks).
2. Check every applicable item in `docs/design-system/ui-acceptance-criteria.md`.
3. Capture and visually review screenshots (desktop + `320/390px` mobile, light & dark themes, Arabic RTL sample verses `1:1`, `2:1`, `9:1`, `95:1`). If browser automation is unavailable, state clearly why and provide a concise manual verification checklist.
4. Report changed files, actual test results, and any remaining pending owner decisions (do not decide pending **D01–D10** items silently).
