# Component Guidelines — Qur’an Saku

**Status:** Proposed shared component specification (pending owner approval before implementing application UI in `app/`).  
**Rule:** Reuse existing shared components before creating new ones. Zero hardcoded theme colors; zero invented scripture or media.

## 1. Navigation & Shell Components

| Component | Purpose | Semantics / Keyboard | States & Rules |
|---|---|---|---|
| **AppShell** | Responsive wrapper for desktop left rail (`>= 768px`), mobile context header + bottom nav (`< 768px`), centered reading area (`max-width: var(--reader-max-width)`), optional desktop side column (`>= 1200px`). | `<header>`, `<nav>`, `<main>`, optional `<aside>`. Skip-to-content link as first focusable element. | Respects `--safe-*` insets; no nested scroll traps on mobile; zero horizontal overflow at `320px`. |
| **Logo** | Understated open-book symbol + `Qur’an Saku` wordmark. | `<a>` to `/` with accessible text; decorative SVG marked `aria-hidden="true"`. | Uses `--primary` and `--ink` only. Final brand mark remains pending **D08**. |
| **NavLink** | Primary destination link (`Beranda`, `Al-Qur’an`, `Jelajahi`, `Koleksi`, `Pengaturan`). | `<a>` with `aria-current="page"` when active. | Default, hover (`@media (hover: hover)`), focus-visible, active (`--surface-muted` + `--primary` text + marker), min `48px` target. Mobile label `>= 12px`. |
| **ModeSwitch** | Switch between `Read · Baca`, `Watch · Tonton`, and `Learn · Pelajari` **without losing canonical verse anchor**. | `role="tablist"` with `role="tab"`, `aria-selected`, `aria-controls`; Left/Right arrow navigation (respecting RTL dir). | Selected state uses `--primary` / `--on-primary` (never color alone — includes border/active label). Always keyboard accessible. |

## 2. Core Controls

| Component | Purpose | Semantics / Keyboard | States & Rules |
|---|---|---|---|
| **Button** | Variants: `primary` (solid `--primary`), `secondary` (border `--border`), `tertiary` (text `--primary`), `destructive` (`--danger`, **only** for destructive confirms). | Native `<button type="button|submit">`. Icon-only buttons require `aria-label`. | Default, hover, focus-visible (`3px` outline + offset), pressed (`scale(0.97)` disabled under reduced motion), disabled (`opacity: 0.5` + reason), loading (`aria-busy="true"`). Min `48px`. |
| **SearchField** | Live filter input for surahs, Arabic verses, or Library items. | `<search>` landmark + `<label>` + `<input type="search">` + optional clear/reset button. | Empty, typing, clearable, no-results message, storage/source error. Never sends private Library queries over network. |
| **SelectField** | Accessible native `<select>` for Surah, Juz, Page, Qari, Arabic Font, Size. | Explicit `<label htmlFor>` wrapping or linked. | Min `48px`, full width in responsive grids, clear focus ring. |
| **ThemePicker** | User selector for the 6 proposed themes (`Sakinah`, `Sandstone`, `Olive Garden`, `Ocean Mist`, `Pearl & Mauve`, `Midnight Emerald`) + `Terang / Gelap / Sistem` mode. | `<fieldset>` + radio cards/buttons with tiny live semantic swatch previews (using theme tokens, **never** hardcoded hexes in component logic). | Shows active checkmark + `aria-checked="true"`; persists locally without account. |

## 3. Reading & Quran Integrity Components

| Component | Purpose | Semantics / Keyboard | States & Rules |
|---|---|---|---|
| **SurahListItem** | Row in directory/search results: surah number, transliteration, English/Indonesian subtitle, Arabic name, ayah count, offline dot/label. | `<button>` or `<a>` row, min `48px`, logical padding, divider-separated (not nested cards). | Arabic name carries `lang="ar" dir="rtl"`. Clean empty/hover/focus/active states. |
| **BasmalaHeader** | Centered display-only Basmala between Surah banner and ayah 1 for surahs `2..114` (excluding `9`). | `<p lang="ar" dir="rtl">`. | **Display-only lossless split:** never modifies canonical `entry.text` (**BR02**). Never shown separately on Surah `1` (`1:1` IS Basmala) or Surah `9`. |
| **VerseCard** | Primary sacred text container: metadata header (`surah:ayah`, page, juz), primary Arabic verse, optional secondary translation, compact action slot. | `<li>` or `<article>`; Arabic `<p lang="ar" dir="rtl">`; screen-reader order: reference → Arabic → translation. | Active card uses `--surface-muted` + `4px` inline-start `--primary` bar. **Zero** letter-spacing on Arabic; **zero** injected markup inside canonical verse text; **no** hardcoded colors. |
| **PageReader** | Approved edition-specific mushaf page layout viewer. | Page landmark + prev/next controls (`<= 1` / `>= 604` disabled). | If approved page layout assets are missing, show `ContentAvailability` honest fallback offering switch to **Verse** view. **Never** simulate authentic printed lines. |
| **VerseActionMenu** | Per-verse actions: play ayah, bookmark toggle, open private note, copy verbatim Arabic, open Watch/Learn at same verse. | Accessible `<menu>` / popover or bottom sheet on mobile; Escape closes & restores focus. | Bookmark uses `aria-pressed` + text label. Copy preserves exact canonical bytes. |

## 4. Audio, Watch & Learn Components

| Component | Purpose | Semantics / Keyboard | States & Rules |
|---|---|---|---|
| **QariPicker** | Select licensed Hafs recording (or labeled synthetic fixture in local prototype). | `<select>` or radio dialog. | Displays recording style/duration; **switching preserves active `surah:ayah`**, never raw playback time (**BR08**). |
| **AudioBar** | Persistent/inline playback bar: play/pause, scrubber, `mm:ss / mm:ss`, qari picker, status/error. | `aria-label="Pemutar audio"`, `<input type="range">` with label, `aria-pressed` on play/pause. | **Never autoplays (BR07).** Shows clear `Audio uji sintetis` badge for fixtures. Honest unavailable/network-error fallback. |
| **CinematicPlayer** | Optional Watch mode visual player driven by audio master clock. | `16:9` aspect frame, separate controls, explicit toggle to turn visuals off. | **Never** embeds Arabic or subtitle text inside video/image frames. Respects `prefers-reduced-motion` (static high-res still). Shows `Ilustrasi — tidak berskala` where applicable. Honest unavailable state when unpublished. |
| **SubtitlePanel** | Separate DOM overlay/panel displaying approved translation/subtitle synced to recording cues. | `<div role="region" aria-live="off">` (avoid noisy live announcements per cue unless toggled). | Always legible against `--surface` / controlled scrim; cites reference edition & version (**BR03**). |
| **ReferenceCard** | Learn mode container distinguishing **translation**, **tafsir**, **scientific context**, and **reflection**. | `<article>` with clear type label, body text, and expandable source/license citation block. | Separate layers visually with subtle inline-start border + label (not decorative pills). Never labels drafts/conceptual content as approved. |

## 5. Offline, Library & Feedback Components

| Component | Purpose | Semantics / Keyboard | States & Rules |
|---|---|---|---|
| **ContentAvailability** | Honest state card when corpus, page layout, audio, Watch, or Learn content is unavailable or unpublished. | `role="status"` or `<section>`. | Explains *why* clearly in Indonesian + actionable return path (e.g., `Kembali ke Baca` or `Unduh paket terverifikasi`). Zero fake previews. |
| **DownloadItem** | Opt-in corpus/media download row showing edition/version, byte size, verification date, progress bar, cancel, and remove actions. | `<progress>` with accessible label. | Distinguishes deleting downloaded media from deleting personal bookmarks/notes. Handles failed checksum/update safely (preserves previous valid pack). |
| **EmptyState** | Calm dashed/quiet prompt for empty Library, empty search, or first visit. | Heading + short explanation + single primary/secondary action. | Zero fabricated history or promotional filler. |
| **Dialog / BottomSheet** | Modal confirmation, search, note editor, backup preview. Centered modal on `>= 768px`; **bottom sheet** on `< 768px` with safe-area padding. | Native `<dialog>` (`showModal()`), focus trap, `Escape` cancels (unless committing transaction), restores focus to opener. | Entry animation disabled under `prefers-reduced-motion: reduce`. Destructive confirm uses `destructive` button variant. |
| **Toast** | Brief non-blocking confirmation for explicit user actions (bookmark saved, backup imported, error). | `role="status"` / `aria-live="polite"` (or `assertive` for critical errors). | **Never** fires on normal page turns or navigation. Clears/dismisses cleanly without obstructing the thumb zone. |
| **Skeleton** | Dimension-preserving loading placeholder. | `aria-hidden="true"` + parent `aria-busy="true"`. | Static muted block under reduced motion; **never** renders invented placeholder Quran text. |

## 6. Styling Enforcement Rules

1. **No hardcoded colors** inside component CSS or TSX (`#hex`, `rgb()`, `hsl()` forbidden outside `tokens.css`).
2. **Logical CSS only** (`inline-start`, `inline-end`, `block-start`, `block-end`).
3. **One component responsibility:** keep canonical data, derived search, timing cues, and UI state cleanly separated.
4. **Reuse before creating:** document any new visual pattern in `docs/design-system/component-guidelines.md` before shipping.
