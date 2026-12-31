# UI Acceptance Criteria — Qur’an Saku

Every UI task MUST pass the applicable checks below before being marked complete (referenced by `AGENTS.md` item #10).

## 1. Visual Hierarchy & Anti-Clutter
- [ ] Primary content (Arabic scripture on Read screens, active flow on other screens) leads visually above controls and metadata.
- [ ] No excessive nested cards, unnecessary headings, decorative pill spam, flashy gradients, or generic AI-generated UI clutter.
- [ ] Calm, respectful, documentary tone across all screens; zero ads, paywalls, tracking banners, or engagement ranking.
- [ ] Visual changes reuse existing shared components; any new visual pattern is documented in `component-guidelines.md`.

## 2. Design Tokens & Theming
- [ ] All colors, spacing, typography, radii, borders, shadows, and z-index layers consume **semantic CSS variables** from `tokens.css` (or equivalent approved token module).
- [ ] **Zero hardcoded theme colors** (`#hex`, `rgb()`, `hsl()`) inside application component files outside the token sheet.
- [ ] Supports `light`, `dark`, and `system` preference (`prefers-color-scheme`) plus user-selected proposed themes (`Sakinah`, `Sandstone`, `Olive Garden`, `Ocean Mist`, `Pearl & Mauve`, `Midnight Emerald`) without flash of wrong theme.
- [ ] Theme selection persists locally in `localStorage` and falls back cleanly when storage is blocked or corrupt.

## 3. Accessibility (WCAG 2.2 AA Target)
- [ ] Every foreground/background text pair meets **`>= 4.5:1`** contrast ratio across **all enabled themes and light/dark modes** (verified mathematically by automated test harness).
- [ ] Color is never the sole indicator of state (paired with text label, icon, border accent, `aria-pressed`, `aria-selected`, or `aria-current`).
- [ ] Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<footer>`), skip-to-content link, proper heading hierarchy, and explicit `<label>` on every input/select.
- [ ] Full keyboard navigation: `Tab` order logical, visible focus ring (`>= 2px` with offset), `ModeSwitch` arrow navigation, `<dialog>` focus trap + `Escape` cancel + focus restore.
- [ ] Screen-reader reading order: verse reference → Arabic (`lang="ar" dir="rtl"`) → translation/subtitle.
- [ ] Verified at **200% browser text zoom** without clipping, overlap, or lost functionality.
- [ ] **`prefers-reduced-motion: reduce`** disables all transitions, entry animations, and press transforms; Watch mode switches to static high-res stills.
- [ ] Live regions (`role="status"` / `aria-live`) announce meaningful confirmations/errors without spamming normal navigation.

## 4. Mobile-First Responsive & Thumb Zone
- [ ] Tested at **`320px`, `360px`, `390px`, `768px`, `1280px`, and `1440px`** viewports with **zero horizontal scroll**.
- [ ] All interactive touch targets are **`>= 48px`** (`--tap`) on mobile.
- [ ] Primary frequent controls sit within the **mobile thumb zone** (fixed bottom bar with `env(safe-area-inset-bottom)`), dialogs open as bottom sheets on narrow screens, and scroll padding prevents obscuring the last verse/footer.

## 5. Arabic Typography, RTL & Quran Integrity
- [ ] Every Arabic scripture element sets `lang="ar" dir="rtl"`, uses verified licensed Arabic fonts (`SIL OFL 1.1` self-hosted or approved edition font; zero external CDN tracking), `line-height >= 1.9`, and **`letter-spacing: 0`**.
- [ ] Canonical Arabic text is **100% immutable and verbatim** (**BR02**): no inline markup injected inside verse text, no normalized display text, lossless display-only Basmala separation (`1:1` intact, `9:1` without Basmala, `2..114` centered above ayah 1).
- [ ] CSS uses **logical properties** (`margin-inline`, `padding-inline`, `border-inline-start`, `text-align: start`) for RTL/multilingual readiness.
- [ ] No invented Quran text, tafsir, translation, attribution, audio timing, or fabricated history/progress.
- [ ] Translation, tafsir, scientific explanation, personal reflection, and creative visuals remain **visibly separated** with clear source/license labels (**BR03**).
- [ ] Unpublished Watch/Learn features show honest unavailable states; **no forced autoplay** (**BR07**); **no text baked into visual frames**; **no prohibited imagery** (**BR06**).

## 6. Offline, Error, Loading & Visual Review Evidence
- [ ] Loading states preserve dimensions (`Skeleton`) without fake scripture.
- [ ] Error/empty/offline states remain inline, actionable, and honest; failed offline updates retain the previous verified package.
- [ ] Library storage errors are isolated per store (bookmarks, notes, history do not mask each other).
- [ ] **Automated checks pass:** `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` (including design-token/contrast/OFL/isolation harness).
- [ ] **Screenshot visual review completed** (desktop + mobile light/dark, plus sample Arabic verses `1:1`, `2:1`, `9:1`, `95:1`) before marking any UI task complete (`AGENTS.md` item #11).
