# Design System Assessment & Implementation Roadmap

**Date:** 2026-12-31  
**Status:** Assessment & Design System Harness complete. **Awaiting owner approval before implementing application UI (`app/`).**  
**Preserved existing decisions:** F00, F01 (ADR 001), D01/D02 (ADR 002), Pre-F02 dummy (ADR 003), private local Tanzil (ADR 004), D04 AGPL-3.0 (ADR 005), D03 gapless format & synthetic F04 prototype (ADR 006).

## 1. Assessment of Existing Specifications & References

### Files Inspected
- `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `docs/decisions.md`
- `docs/product/requirements.md`, `docs/product/business-rules.md`
- `docs/governance/content-policy.md`, `docs/governance/visual-standard.md`
- `docs/architecture/system-design.md`, `data-model.md`, `offline.md`, `cinematic-timeline.md`
- `docs/engineering/standards.md`, `docs/development/tasks.md`, `progress.md`, `f00-assessment.md`, `d01-d02-source-proposal.md`, `d03-audio-proposal.md`, `f06-anbiya-21-33-spec.md`
- `docs/design-system/Quran_Saku_Design_System.md` (note: prompt referred to `design-system.md`)
- `docs/design-system/visual-identity.md`
- `docs/design-system/references/Quran_Saku_UI_Prototype.html` (`2.6 MB`, prompt referred to `ui-prototype.html`)
- `app/page.tsx`, `app/styles.css`, `scripts/local-reader/*`, `scripts/local-reader/design-tokens.test.mts`

### Key Findings

| Area | Finding | Impact / Recommendation |
|---|---|---|
| **Naming mismatches** | `AGENTS.md` referenced `docs/design-system/ui-acceptance-criteria.md` and `.agents/skills/ui-ux-design/SKILL.md`, which did not yet exist. On disk, the spec is `Quran_Saku_Design_System.md` and the prototype is `Quran_Saku_UI_Prototype.html`. | **Resolved in harness:** created both missing files + `design-system-review/SKILL.md` and aligned `AGENTS.md`. |
| **Theme coverage gap** | `Quran_Saku_Design_System.md` defines only 1 light + 1 dark palette; `scripts/local-reader/reader.css` has `light` / `sepia` / `dark` with slightly different hex values (`#1a523e` / `#f6f3ea` vs `#205b49` / `#f7f6f0`). | **Resolved in harness:** `tokens.css` unifies `Sakinah` default (`#205B49` / `#F7F6F0`) and specifies **all 6 proposed themes × light/dark (12 palettes)** — **180/180** WCAG 2.2 AA contrast checks verified mathematically (`5.28:1 – 16.42:1`). |
| **Touch target discrepancy** | `Quran_Saku_Design_System.md` and `Quran_Saku_UI_Prototype.html` specify `>= 44px`, while `visual-identity.md` and `scripts/local-reader/reader.css` enforce **`>= 48px`**. | Standardized on **`--tap: 48px`** (stricter, safer for mobile thumb zone). |
| **Reference HTML prototype risks** | Contains a `2.6 MB` embedded base64 `--cosmic` PNG with OpenAI C2PA metadata, hardcoded inline styles (`textarea`, buttons), `alert()` dialogs, `11px` mobile nav text, `body.dark` class toggling (no `prefers-color-scheme`), missing `prefers-reduced-motion`, missing `safe-area-inset-*`, `text-align: right` (non-logical), missing `dir="rtl"` on `.arabic-name`, and example Arabic/translation strings. | **Treat strictly as visual reference only.** Never copy its inline styles, `alert()`, embedded PNG, or unverified text into production `app/` or `out/`. |
| **Font licensing** | `Quran_Saku_Design_System.md` lists `Inter` (UI) and `Noto Naskh Arabic` as candidates without license confirmation. Repo already has **3 verified SIL OFL 1.1 self-hosted Arabic fonts** (`Amiri`, `Scheherazade New`, `Noto Naskh Arabic`) in `scripts/local-reader/fonts/`. | Reuse the 3 verified OFL Arabic fonts; keep UI font as `system-ui` stack until `Inter` (or alternative) is approved & self-hosted under **D08**. |
| **ModeSwitch semantics** | `Quran_Saku_Design_System.md` specifies `tab` semantics + arrow navigation, while `Quran_Saku_UI_Prototype.html` uses `<button aria-pressed>` inside `role="group"`. | Follow `tab` semantics (`role="tablist"`/`role="tab"`/`aria-selected` + arrow navigation) in production `ModeSwitch`. |
| **Uncommitted local changes preserved** | Repo already had uncommitted work on `AGENTS.md`, `docs/adr/001-f01-static-pwa.md` (Node 24 → 26), `docs/development/f06-anbiya-21-33-spec.md`, Basmala display separation in `scripts/local-reader/*`, and `progress.md`. | Preserved untouched (except minimal additive link update in `AGENTS.md`). |

## 2. Design System Harness Created (Documentation & Skills Only — No App UI Changed)

| File | Purpose |
|---|---|
| `docs/design-system/design-principles.md` | Quiet Clarity philosophy, 6 UX principles, Quran integrity rules, anti-clutter guardrails |
| `docs/design-system/tokens.css` | Implementation-ready semantic CSS variables for all **6 proposed themes × light/dark (12 palettes)**, 4 px spacing, type scale, radii, elevation, z-index, safe areas, motion |
| `docs/design-system/tokens.md` | Contrast audit matrix (`180/180` AA pass), `light`/`dark`/`system` resolution contract, migration map from `reader.css` |
| `docs/design-system/component-guidelines.md` | Contracts, states, ARIA, keyboard, RTL, and no-hardcoded-color rules for all 24 shared components |
| `docs/design-system/screen-specifications.md` | Responsive breakpoints, route/deep-link invariants, and state specs for all 11 screens |
| `docs/design-system/ui-acceptance-criteria.md` | Auditable pass/fail checklist (referenced by `AGENTS.md` #10) |
| `.agents/skills/ui-ux-design/SKILL.md` | Implementation skill (referenced by `AGENTS.md` #3) |
| `.agents/skills/design-system-review/SKILL.md` | Design-system & accessibility review skill |
| `AGENTS.md` | Minimally aligned references to actual filenames + review skill |

## 3. Shared Component Inventory (24 Components)

- **Shell & Navigation:** `AppShell`, `Logo`, `NavLink`, `ModeSwitch`
- **Core Controls:** `Button` (`primary`/`secondary`/`tertiary`/`destructive`), `SearchField`, `SelectField`, `ThemePicker`
- **Quran Reading & Integrity:** `SurahListItem`, `BasmalaHeader`, `VerseCard`, `PageReader`, `VerseActionMenu`
- **Audio, Watch & Learn:** `QariPicker`, `AudioBar`, `CinematicPlayer`, `SubtitlePanel`, `ReferenceCard`
- **Offline, Library & Feedback:** `ContentAvailability`, `DownloadItem`, `EmptyState`, `Dialog / BottomSheet`, `Toast`, `Skeleton`

**Reusable logic ready to migrate from `scripts/local-reader/` into shared `app/` modules (after approval):**
- `navigation.mts` (114/30/604 index, `splitBasmalaForDisplay`, `parseVerseJump`, fragment links)
- `arabic-search.mts` (dual dagger-alif derived search index)
- `preferences.mts` (extend from `light/sepia/dark` to the 6 themes + `colorMode: light|dark|system`)
- `storage.mts`, `library-search.mts`, `library-backup*.mts` (IndexedDB offline, bookmarks, notes conflict detection, history, backup preview)
- `audio.mts`, `audio-panel.mts` (gapless cue validator, verse-preserving switch)
- `fonts/*` (verified SIL OFL 1.1 Arabic fonts)

## 4. Pending Decisions (Must Not Overwrite Silently)

- **D08 (Design Identity & Themes):** Confirm final brand name lockup/logo, whether all 6 proposed themes ship in Settings (and confirm `Sakinah` as default), UI typeface (`system-ui` vs self-hosted `Inter`), pilot surahs, and release thresholds.
- **D01/D02 (Corpus & Translation):** Qualified reviewer sign-off, LPMQ pentashihan confirmation, and written offline rights for Indonesian translation / Tafsir Ringkas.
- **D03 (Audio):** Two+ real Hafs qari recordings, per-reciter offline rights, and timing verification.
- **D05 (Production Stack):** Hosting, CDN/object storage, backend timing, and budget.
- **D06/D07 (Editorial & Visuals):** Qualified reviewers, sound policy, AI/visual provider rights & budget (reference prototype's `--cosmic` PNG must not be shipped).
- **D10 (Targets):** Supported browser matrix, performance budget, and offline storage quota.

## 5. Accessibility Concerns & Implementation Risks

1. **Nested theme/mode flash (FOUC):** Setting `data-theme` and `data-color-mode` only inside React `useEffect` will flash light theme on dark-mode users; requires a tiny inline pre-hydration script in `app/layout.tsx` (respecting CSP if configured).
2. **Dark theme contrast on muted/accent/error overlays:** Verified mathematically in `tokens.css`, **but** browser font anti-aliasing and translucent `backdrop-filter` surfaces over scrolling Arabic text must be visually checked in Brave/Safari/Chrome.
3. **`11px` labels & tight targets:** Reference prototype used `11px` bottom-nav text and `44px` buttons; production must hold `12px` (`--type-micro`) minimum and `48px` (`--tap`) targets.
4. **Arabic shaping & harakat clipping:** Self-hosted `.ttf` fonts add ~1.05 MB to offline shell cache — consider converting/checking licensed `.woff2` builds later for faster mobile install, and verify `Amiri` / `Scheherazade New` / `Noto Naskh Arabic` clipping across Android/iOS/desktop at 200% zoom.
5. **Reference PNG copyright/C2PA risk:** `docs/design-system/references/Quran_Saku_UI_Prototype.html` embeds a `2.6 MB` generated PNG inside Git if committed — confirm with owner whether to keep it as local reference or move binary assets out before adding more prototypes.
6. **Public PWA isolation vs production reader:** Currently `scripts/shell.test.mjs` asserts `.local-corpus/` and reader scripts are absent from `out/`. Do **not** relax that guard until F02/D01/D02 gates are cleared.
7. **Screen-reader noise during audio/Watch:** Keep `SubtitlePanel` `aria-live="off"` by default so screen readers do not interrupt playback on every cue update.
8. **`ModeSwitch` RTL arrow direction:** Ensure Left/Right arrow navigation flips naturally in RTL locales.

## 6. Proposed File Changes (After Owner Approval)

1. **Phase 1 — Token & Theme Foundation (no real Quran content in `out/`):**
   - Add `app/styles/tokens.css` (from `docs/design-system/tokens.css`) + `app/components/` shared primitives (`AppShell`, `Logo`, `NavLink`, `Button`, `ModeSwitch`, `ThemePicker`, `ContentAvailability`, `EmptyState`, `Dialog`, `Toast`, `Skeleton`).
   - Add tiny pre-paint theme script in `app/layout.tsx` + `ThemeProvider` (`localStorage` + `prefers-color-scheme`).
   - Extend `scripts/local-reader/design-tokens.test.mts` (or shared `scripts/design-system.test.mts`) to verify **all 12 palettes**, forbid hardcoded hex colors in `app/components/**`, and verify `tokens.css` parity.
2. **Phase 2 — Navigation Shell & Empty/Honest Screens (`app/`):**
   - Implement `/`, `/quran`, `/explore`, `/library`, `/settings` with honest unavailable states (zero unapproved religious text!).
   - Migrate `Settings` theme picker (all 6 proposed themes + `Terang`/`Gelap`/`Sistem`), Arabic font & size controls.
3. **Phase 3 — Local Dev Reader Migration (after approval, keeping `out/` isolated):**
   - Migrate `scripts/local-reader/` to consume the shared `tokens.css` + 6 themes + updated semantic token names (`--primary`, `--surface-muted`, `--ink-secondary`, `--accent-*`, `--danger-*`).
4. **Phase 4 — Post-Gate Integration (gated on D01/D02/D03/D06/D07):**
   - F02/F03: Verified corpus + translation in production `app/` reader (`Read` verse/page).
   - F04/F05: Licensed gapless qari audio + atomic offline library.
   - F06/F07: Reviewed `21:33` `Watch` POC + `Learn` references.

## 7. Implementation Roadmap (Sequenced)

1. **Owner Approval Gate:** Review and approve this harness, choose default theme (`Sakinah` proposed), confirm whether all 6 themes ship in Settings, and confirm UI font (`system-ui` vs `Inter`).
2. **Milestone A — Tokens, Primitives & CI Guard:** Build `app/styles/tokens.css`, core shared components, no-hardcoded-color & 12-palette WCAG AA test harness.
3. **Milestone B — Responsive App Shell & Settings:** Implement mobile bottom nav (`48px`, safe area), desktop left rail, `/`, `/explore`, `/library`, `/settings` (6 themes + light/dark/system), keeping honest unavailable states for unpublished content.
4. **Milestone C — Reader Prototype Alignment:** Align `scripts/local-reader/` onto the unified token sheet and test screenshots at `320px`, `360px`, `390px`, `768px`, `1280px`, `1440px` across light/dark themes.
5. **Milestone D — Gate-Protected Product Features (F02–F07):** Plug in verified corpus, LPMQ translation, licensed qari audio, offline downloads, and reviewed Watch/Learn content as each decision gate closes.
