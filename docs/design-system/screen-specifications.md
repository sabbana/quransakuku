# Screen Specifications — Qur’an Saku

**Status:** Proposed screen specifications (awaiting owner approval before `app/` UI implementation).  
**Aligned with:** `docs/design-system/Quran_Saku_Design_System.md`, `docs/product/requirements.md` (P01–P12), `docs/product/business-rules.md` (BR01–BR10).

## Responsive Layout Breakpoints

| Breakpoint | Shell Layout | Navigation | Side Panel | Reading Column |
|---|---|---|---|---|
| **Mobile (`< 768px`)** | Single column | Sticky compact context header + fixed **bottom thumb-zone nav** (`Beranda`, `Al-Qur’an`, `Jelajahi`, `Koleksi`) with `safe-area-inset-bottom` | Collapsible sheet / dialog | Full width minus `--space-3`–`--space-4` padding; `0` horizontal scroll at `320px` |
| **Tablet (`768–1199px`)** | Two column | Left rail (`--rail-width`) or compact nav | Stacked / toggleable | Centered up to `--reader-max-width` (`760px`) |
| **Desktop (`>= 1200px`)** | Three column (reader screens) | Fixed left rail (`--rail-width`) | Optional contextual panel (`--aside-width`) for preferences, quick note, sources | Centered up to `--reader-max-width` (`760px`) |

## Deep-Link & State Invariant

- Stable route identity uses **`edition + surah + ayah`** (**BR01**):
  - `/` — Home (`Beranda`)
  - `/quran` — Quran directory (`Al-Qur’an`)
  - `/quran/[surah]?ayah=[n]&mode=read|watch|learn&view=verse|page` — Reader
  - `/explore` — Explore (`Jelajahi`)
  - `/library` — Library (`Koleksi`)
  - `/settings` — Settings (`Pengaturan`)
- Switching between `Read`, `Watch`, `Learn`, or between `verse` and `page` view **preserves the active canonical ayah**.
- Browser Back restores scroll position and focus target.

## Screen-by-Screen Specifications

| Screen | Primary Content & Actions | Empty / Loading / Error / Unavailable States | Key Components |
|---|---|---|---|
| **Home (`/`)** | Compact welcome header, primary **Continue reading** card (only when real `lastRead` exists), quick browse to Quran directory, curated published items only. **No** fabricated history, rankings, or engagement metrics. | First visit shows quiet `Start reading` entry without fake `lastRead`. Unpublished visual cards show honest `Segera hadir` or are omitted. | `AppShell`, `Logo`, `NavLink`, `SurahListItem`, `ContentAvailability`, `EmptyState` |
| **Quran Directory (`/quran`)** | Tabs for `Surah` / `Juz`, `SearchField` (number, Arabic, transliteration, English), offline availability indicator per edition/package. | Empty search → clear message + `Reset`. Offline without pack → prompt to download verified release when online. | `AppShell`, `SearchField`, `SurahListItem`, `ContentAvailability`, `Skeleton` |
| **Read — Verse (`/quran/:surah?mode=read&view=verse`)** | Sticky/bottom quick toolbar (`‹`, ref/page/juz, `›`, `A−/A+`, theme toggle, Arabic search), collapsible full controls panel, centered `BasmalaHeader` (surahs `2..114` except `9`), `VerseCard` with primary verbatim Arabic + optional verified translation + `VerseActionMenu`, `AudioBar` (when licensed/fixture track exists), `ModeSwitch`. | Corpus missing → integrity message + retry/download verified pack. Translation unapproved (D02) → Arabic only with clear honest notice. Audio unavailable → honest fallback without blocking reading. | `AppShell`, `ModeSwitch`, `BasmalaHeader`, `VerseCard`, `VerseActionMenu`, `AudioBar`, `QariPicker`, `Dialog` |
| **Read — Page (`/quran/:surah?mode=read&view=page`)** | Approved edition-specific mushaf page view with prev/next page navigation (`1..604`), accurate mid-page juz starts, active verse highlighted cleanly. | When approved printed-line page layout assets are absent, **never** simulate authentic printed lines — show `ContentAvailability` with explicit switch to `Verse` view (or clearly label verse-grouped page mode in local dev prototype). | `AppShell`, `ModeSwitch`, `PageReader`, `BasmalaHeader`, `VerseCard`, `AudioBar`, `ContentAvailability` |
| **Watch (`/quran/:surah?mode=watch`)** | `16:9` `CinematicPlayer` synced to audio master clock, separate legible Arabic & `SubtitlePanel` overlay, play/pause/seek, `QariPicker`, source/license link, explicit illustration label (`Visualisasi tidak berskala`), toggle to turn visuals off. | Unpublished content → `ContentAvailability` returning cleanly to `Read`/`Learn` (no fake previews or stock loops). Missing timing → fall back to `Read + audio`. Reduced motion → static high-resolution stills only. | `AppShell`, `ModeSwitch`, `CinematicPlayer`, `SubtitlePanel`, `AudioBar`, `QariPicker`, `ContentAvailability` |
| **Learn (`/quran/:surah?mode=learn`)** | Distinct `ReferenceCard` layers for reviewed **translation**, **tafsir**, **scientific context** (clearly separated from tafsir), and **personal reflection**, plus reviewed educational video when published, citations & range tags. | Unpublished reference → explicit unavailable state with zero AI-invented tafsir. Never mark drafts as approved. | `AppShell`, `ModeSwitch`, `ReferenceCard`, `ContentAvailability`, `Dialog` |
| **Explore (`/explore`)** | Curated published topics and approved Watch/Learn catalog entries. **No** infinite scroll recommendation feed, likes, or ranking. | Show only published approved items; empty catalog displays calm `EmptyState`. | `AppShell`, `EmptyState`, `ContentAvailability`, `ReferenceCard` |
| **Library (`/library`)** | Local **Bookmarks**, **Personal Notes** (up to 2,000 chars, stale-edit conflict protection), **Reading History** (up to 30 distinct visits), **Downloads** summary, unified search/filter/sort (`Terbaru` / `Urutan surah`), JSON backup export/import with per-item conflict preview and reconfirmation reset. | Independent per-store error messages (failure in notes store must not hide bookmarks/history). Clear confirmation distinguishes deleting notes/history from deleting downloaded media. | `AppShell`, `SearchField`, `DownloadItem`, `EmptyState`, `Dialog`, `Toast` |
| **Settings (`/settings`)** | `ThemePicker` (6 proposed themes: `Sakinah`, `Sandstone`, `Olive Garden`, `Ocean Mist`, `Pearl & Mauve`, `Midnight Emerald` + `Terang / Gelap / Sistem`), UI language (Indonesian first; locale-ready), Arabic font (`Amiri`, `Scheherazade New`, `Noto Naskh Arabic`, `Sistem`), Arabic text size (`sm`–`xl`), translation toggle, default qari, reduced motion note, storage & offline management, privacy & open-source attribution (`AGPL-3.0`, `CC BY 3.0`, `SIL OFL 1.1`). | Clear warning when browser storage is blocked/unsupported or persistence is not guaranteed. All settings work offline locally without login. | `AppShell`, `ThemePicker`, `SelectField`, `DownloadItem`, `Dialog` |
| **Offline / Downloads** | Explicit opt-in corpus & media downloads showing edition/version, byte size, verification date, checksum status, progress, cancel, and remove. | Atomic update (stage → verify SHA-256 → activate); failed update retains previous valid pack. Offline banner notes disconnected devices cannot receive immediate withdrawals (**BR10**). | `DownloadItem`, `ContentAvailability`, `Toast`, `Dialog` |
| **Editorial (Future — F08)** | Protected routes for draft, verse ranges, source/license evidence, independent review, approve, publish, withdraw, and audit log. | Never exposed in public guest navigation; prevents publishing without approvals, version hash, and audit record. | Separate protected bundle (never precached by public SW) |

## Non-Production Prototype Warning

`docs/design-system/references/Quran_Saku_UI_Prototype.html` is a **visual reference only**. Do not copy its inline styles, `alert()` dialogs, hardcoded hex values, class-based `body.dark` toggle, `11px` mobile nav font size, unverified example texts, or embedded base64 `--cosmic` PNG into application code.
