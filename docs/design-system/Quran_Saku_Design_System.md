# Qur'an Saku — Design System & UX v0.1
Status: Proposal for owner review · 31 December 2026
Reference: Project Foundation v1.0, P01–P12, BR01–BR10. This document complements the foundation; does not supersede its governance or approve pending decisions.

## 1. Direction: Quiet clarity
The app should feel like a personal reading space and a curated documentary library, not social media. Read is the default; Watch and Learn are available at the same verse context. No registration wall, advertising, ranking, forced autoplay or premium gating. Creative visuals are explicitly labeled as illustrations; the text, translations and tafsir remain distinct.

## 2. Brand and tokens
Proposed name lockup: Qur'an Saku with an understated open-book symbol. No final logo or typeface license selected.
| Token | Light | Dark | Usage |
|---|---|---|---|
| canvas | #F7F6F0 | #111C19 | app background |
| surface | #FFFFFF | #192824 | reading surface |
| primary | #205B49 | #A9D7BE | actions, selected nav |
| on-primary | #FFFFFF | #14291F | text on primary |
| text | #1D3029 | #E8F0EA | primary copy |
| secondary-text | #56675E | #A9BBB0 | metadata |
| border | #DCE4DD | #344A40 | dividers |
| muted-surface | #E8F0E9 | #263A30 | subtle grouping |
| accent | #8A622C | #E1BD78 | restrained highlights, not primary CTA |
| danger | #A12B35 | #FFB4BD | destructive/error |
Typography: candidate Inter or system sans for UI, candidate Noto Naskh Arabic or Quran-edition-specific approved font for verses. Do not use a decorative Arabic font for sacred text. UI 14/20, body 16/26, heading 22/30, display 32/40. Verse text 30–38px mobile, 36–48px desktop; line-height 1.9–2.2, no letter-spacing; use logical RTL and language attributes. Size user-adjustable. Use edition-specific page layout, never simulate it as authentic.
Spacing: 4, 8, 12, 16, 24, 32, 48, 64px. Radius: 8 controls, 12 cards, 18 media; shadows subtle; divider rather than nested cards. Touch targets >=44px. Focus ring 2px with offset. Animation 150–220ms, disabled/reduced under prefers-reduced-motion.
Light/dark/system preference. Verify contrast, font license and Arabic rendering before implementation; these are design targets, not a completed accessibility audit.

## 3. IA and navigation
Mobile bottom navigation: Beranda, Al-Qur'an, Jelajahi, Koleksi; Pengaturan reachable via header. Desktop fixed left rail, with reading area centered (max 760px), optional contextual side panel on wide screens. No account required.
Routes (proposal): /, /quran, /quran/:surah?ayah=&mode=read|watch|learn&view=verse|page, /explore, /library, /settings. Deep link stable edition/surah/verse identity; not page or raw audio timestamp. State preserves ayah when switching modes; back navigation restores scroll and focus.

## 4. Screen inventory and interactions
| Screen | Primary content/action | Empty/error design |
|---|---|---|
| Home | Continue reading, browse Quran, curated visual content | First visit: start reading, no fabricated history |
| Quran directory | Surah/Juz tabs, search, offline availability | No results, clear search, retry only if necessary |
| Read (verse) | Arabic primary, verified translation, per-verse menu, qari/audio, bookmark | corpus unavailable -> integrity message, retry/download verified release |
| Read (page) | Approved mushaf layout, page prev/next, selected verse | no approved page assets -> switch to Verse; never approximate |
| Watch | Quiet video frame, play/pause/seek, qari, subtitle, source, illustration label | no published content -> return to Read/Learn; no fabricated preview |
| Learn | Reference summary, verified tafsir, educational video when available, sources | no published reference -> explicit unavailable state |
| Explore | curated topics and published cinematic/learning catalog | show available topics only; not infinite recommendation feed |
| Library | bookmarks, notes, history, downloads | local empty message and link to reader; clear-data confirmation |
| Settings | display theme, UI language, translation, qari, text size, reduced motion, download storage | per-device preferences; warn for unsupported storage/locale |
| Offline | app shell, corpus download, optional media with bytes/progress/cancel | last known verified text with version; no promise of immediate revocation offline |
| Editorial (future) | draft, ranges, source/license evidence, review, publish/withdraw | prevent publish without approvals, version and audit; not exposed publicly |

## 5. Core experience flows
Guest: Home -> directory -> select surah/verse -> Read -> Watch/Learn -> same verse. Keep mode switch visible and keyboard accessible; each mode optional.
Reading: choose page or verse -> preserve verse anchor -> adjust font or translation -> bookmark -> library. No modal on normal turn of page.
Watch: explicit play -> audio master clock -> cue-specific visuals + separate Arabic/translation -> pause/seek -> return to Read. Changing qari reloads valid timing for selected recording; fallback to audio-only if unavailable. Never embed generated Arabic in video frames; visuals must not obscure text.
Learn: read source-based reference -> inspect citations and reviewed educational video -> go to contextual ayah. Distinguish quoted translation, tafsir, additional science, and reflection. Never label conceptual content as approved.
Offline: select corpus/media -> show size -> download -> verify -> activate -> remove optional media. Show network/availability honestly; avoid blocking saved text behind login.
Bookmarks/notes: save locally on explicit user action, no registration; optional account sync deferred. Make deleting notes a distinct action from deleting media.

## 6. Components and states
AppShell, Logo, NavLink, ModeSwitch, SurahListItem, SearchField, VerseCard, PageReader, VerseActionMenu, QariPicker, AudioBar, CinematicPlayer, SubtitlePanel, ReferenceCard, ContentAvailability, DownloadItem, EmptyState, Dialog, Toast, Skeleton.
Buttons: primary solid green, secondary border, tertiary text, destructive red only on destructive actions. All default/hover/focus/pressed/disabled/loading states; disabled controls show reason where meaningful. ModeSwitch uses tab semantics and arrow navigation. Bookmark toggle has accessible name + pressed state. Audio never autoplays; play controls accessible and labeled. Error text stays with affected content, retry optional. Loading placeholder preserves expected dimensions and does not render invented scripture. Modal traps focus, Escape closes, restores focus. Notifications accessible live region; no toast for normal reading navigation.

## 7. Responsive and accessibility
< 768px single column, bottom nav and context header; 768–1199px rail or compact nav; >=1200px rail + centered reader + optional reference column. Navigation and reading scroll independent only on desktop if necessary. Avoid horizontal scroll at 320px; test text zoom 200%. Use semantic landmarks, lang=ar and dir=rtl on verses, labels for icons, screen-reader order Arabic then translation, meaningful alt text for visual illustrations. Respect reduced motion and dark mode. Provide transcript and captions for educational media, alternate static illustration for motion-sensitive readers. WCAG 2.2 AA target: audit actual colors, browser font rendering, keyboard and assistive tech.

## 8. Handoff checks
- [ ] Mobile 360/390px, tablet 768px, desktop 1280/1440px layouts tested.
- [ ] Guest can use core modes without sign-in or donations.
- [ ] Page/verse/mode switches keep canonical anchor.
- [ ] Unavailable media and offline failures labeled without fake content.
- [ ] Qari/locale changes not destructive; seek uses correct recording cues.
- [ ] RTL, large text, keyboard, focus, contrast, captions and reduced motion verified.
- [ ] Published text/translation/reference/audio/media linked to verified release and license; review gate maintained.
- [ ] No tracking, autoplay, engagement metrics, unnecessary decoration or unsupported claims.
- [ ] No actual app or content approval inferred from prototype.

Pending owner decisions: approve visual identity/logo, fonts and dark palette; approve supported browser range and performance budget, navigation naming, pilot content, edition, sources and licensing. Prototype data is intentionally limited; real page imagery, audio and video await verified sources and human review.
