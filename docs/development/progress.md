# Progress ledger
The F01 PWA shell has been verified locally. Corpus validation, religious review, and deployment are pending.

| Task | Status | Evidence | Blocker |
|---|---|---|---|
| F00 | Complete | [Assessment](f00-assessment.md) and owner approval on 2026-12-31 | None |
| F01 | Complete locally | [ADR 001](../adr/001-f01-static-pwa.md), clean install, lint, typecheck, build, 2 tests and browser checks | Hosted CI awaits a connected repository |
| Pre-F02 | Complete locally | [ADR 003](../adr/003-pre-f02-dummy-development.md), dummy pack, 5 tests and Brave IndexedDB checks | None |
| Pre-F02 reader | Complete locally | Local dummy reader with search and last-read, 9 tests and Brave design and navigation checks | None |
| Pre-F02 reader offline | Complete locally | 10 tests and Brave bookmark and offline reopen checks | None |
| Pre-F02 reader notes | Complete locally | 10 tests and Brave note creation, offline editing, deletion and conflict checks | None |
| Pre-F02 reader history | Complete locally | 12 tests and Brave history ordering, offline restore and clear checks | None |
| Pre-F02 library | Complete locally | 13 tests and Brave checks for the three collections, offline reopening and links | None |
| Pre-F02 library search | Complete locally | 15 tests and Brave checks for combined search and filters, offline use and independent storage errors | None |
| Pre-F02 library sort | Complete locally | 17 tests and Brave checks for cross-collection ordering, legacy records and offline use | None |
| Pre-F02 library backup | Complete locally | 20 tests and Brave checks for offline export/import, validation, merge and retry | None |
| Pre-F02 library backup preview | Complete locally (browser re-check pending) | 25 tests, HTTP smoke checks and earlier Brave checks for preview; per-item conflict choices wired, awaiting browser verification | Interactive browser verification for conflict dropdowns |
| Local Tanzil corpus validation | Complete locally | [ADR 004](../adr/004-private-tanzil-dev-corpus.md), SHA-256 manifest, 28 tests, verbatim validation (114/6,236/30/604) and PWA isolation | F02 completion and public release remain gated on reviewer + LPMQ |
| Local Tanzil reader | Complete locally | Verified pack (`pack.json`), 32 tests, exact 6,236-verse round-trip, HTTP 200 smoke checks on `127.0.0.1:3002`, PWA isolation, and owner-reported Brave E2E checks (points 1–7) | F02 completion and public release remain gated on reviewer + LPMQ |
| Local Tanzil reader offline & library | Complete locally | 36 tests, SW shell-only check, `verifyPackBytes`, transpilation, PWA isolation, and owner-reported Brave E2E checks (points 1–7) | F02 completion and public release remain gated on reviewer + LPMQ |
| Local Tanzil /perpustakaan | Complete locally | 39 tests, transpilation, SW shell-only list, PWA isolation, and owner-reported Brave E2E checks (points 1–7) | F02 completion and public release remain gated on reviewer + LPMQ |
| Local Tanzil library backup | Complete locally | 44 tests, transpilation, SW shell-only list, PWA isolation, and owner-reported Brave E2E checks (points 1–7) | F02 completion and public release remain gated on reviewer + LPMQ |
| Local Tanzil reader reading prefs & quick jump | Complete locally | 51 tests, transpilation, SW shell-only list, PWA isolation, and owner-reported Brave check for toolbar/A−A+/themes | Quick jump input not reported separately; F02 completion remains gated on reviewer + LPMQ |
| Local Tanzil Arabic verse search | Complete locally | 51 tests, real-corpus benchmark (34.1 ms build / <3.2 ms query), SW shell-only list, PWA isolation, and owner-reported Brave check for **Cari ayat** | F02 completion and public release remain gated on reviewer + LPMQ |
| D03 audio proposal | Format chosen (real qari rights pending) | [d03-audio-proposal.md](d03-audio-proposal.md) & [ADR 006](../adr/006-f04-synthetic-audio-prototype.md) — gapless + timing JSON selected; synthetic local prototype approved | 2+ real Hafs reciters, per-reciter offline rights evidence, and human timing verification |
| Local F04 synthetic audio prototype | Complete locally | 60 tests, two deterministic PCM WAV fixtures (`11.68 s` & `18.14 s`) with HTTP Range support, SW exclusion, PWA isolation, and owner-reported Brave checks (play/pause, seek, A↔B verse-preserving switch, fallback) | Real Hafs reciters, per-reciter offline rights, and human timing verification (D03) |
| Design System Harness v1.0 — Milestone A | Complete locally | `app/styles/tokens.css` (exact parity with `docs/design-system/tokens.css`), 6 proposed themes × light/dark/system, shared UI primitives, 67 tests (180/180 WCAG 2.2 AA pairs, zero hardcoded colors), `out/` isolated | D08 final brand/logo/UI font confirmation |
| Design System Harness v1.0 — Milestone B | Complete locally | Responsive `AppShell` (mobile bottom thumb-zone nav + desktop left rail), `/`, `/explore`, `/library`, `/settings` with live `ThemePicker`, offline SW route precache, 67 tests, `out/` isolated, owner-reported Brave visual check passed | None (D08 final brand/logo/UI font confirmation remains pending) |
| Design System Harness v1.0 — Milestone C | Complete locally | Shared `/tokens.css` served to local Tanzil reader (`3002`), 6 themes × `light`/`dark`/`system` with legacy migration, zero hardcoded colors in `reader.css`, 68 tests, live HTTP + SW smoke checks, `out/` isolated, owner-reported Brave visual check passed | None (F02/D01/D02/D03 gates remain pending before public content) |
| D04 code license & contribution policy | Complete | [ADR 005](../adr/005-d04-agpl-license.md), verbatim [LICENSE](../../LICENSE) (AGPL-3.0), [CONTRIBUTING.md](../../CONTRIBUTING.md) (DCO, security contact) | None |
| D05 target hosting & CDN architecture | Target approved (no provisioning yet) | [ADR 007](../adr/007-d05-static-hosting-and-r2-cdn.md) & [d05-hosting-cdn-proposal.md](d05-hosting-cdn-proposal.md) — Cloudflare Pages + R2, `*.pages.dev`, `$0` target + billing alert, DB deferred to F08 | Billing account holder, pre-provisioning verification |
| Product pivot — EQuran.id API v2 (Phase 1) | Complete locally | [ADR 008](../adr/008-equran-api-v2-pivot.md), `app/lib/equran.ts`, `equran-cache.ts`, `reading-prefs.ts`, self-hosted OFL fonts in `public/fonts/`, CSP updated in `public/_headers`, `/quran` & `/quran/baca`, 80 tests (zero hardcoded colors, 180/180 WCAG pairs), owner-reported Brave check passed | None |
| Product pivot — Local Library & Backup (Phase 2) | Complete locally | `app/lib/user-library.ts`, `LibraryView`, bookmark/note/history wiring in `QuranReader`, JSON export/import with per-item conflict preview & cross-tab reset, 84 tests, zero hardcoded colors, owner-reported Brave check passed | None |
| Product pivot — Visual Episodes & WatchStage (Phase 3) | Complete locally | `app/lib/visual-episodes.ts`, `ExploreCatalog` (`/explore`), `WatchStage` + interactive 5-scene conceptual SVG `AnbiyaPreviewStage` for `21:33` (semantic tokens, zero embedded text, `prefers-reduced-motion`), 88 tests, owner-reported Brave check passed | None |
| F06 POC — Al-Anbiya `21:33` 16:9 still illustrations | Draft preview approved in Brave (D06/D07 review pending) | 5 generated calm documentary `16:9` JPEGs in `public/media/anbiya-21-33/` + SHA-256 `manifest.json` (`status: "draft"`), visually inspected (zero text, BR06-clean), wired into `ScenePreviewStage` with SVG diagram toggle, excluded from SW precache, `/media/*` cache rule, owner-reported Brave check passed | D06 independent review & D07 provider rights check before marking `published` |
| F06 POC — `ScenePreviewStage` + Ar-Rahman `55:19–20` stills | Draft preview approved in Brave (D06/D07 review pending) | Generalized `AnbiyaPreviewStage` → reusable `ScenePreviewStage`; 5 calm `16:9` nature documentary JPEGs in `public/media/rahman-55-19-20/` + SHA-256 `manifest.json` (`status: "draft"`), visually inspected (zero text, BR06-clean), 90 tests, owner-reported Brave check passed | D06/D07 review before marking `published` |
| F06 POC — Al-Mulk `67:1–5` stills (complete 5/5) | Draft preview approved in Brave (D06/D07 review pending) | 5 calm `16:9` cosmic/sky JPEGs in `public/media/mulk-67-3-4/` + SHA-256 `manifest.json` (`status: "draft"`), range expanded `67:3–4` → `67:1–5`, visually inspected (zero text, BR06-clean), 93 tests, owner-reported Brave check passed | D06/D07 review before marking `published` |
| Passage-based Wave 2 — An-Naba `78:6–16` stills (6/6) | Draft preview approved in Brave (D06/D07 review pending) | 6 calm `16:9` nature documentary JPEGs in `public/media/naba-78-6-16/` + SHA-256 `manifest.json` (`status: "draft"`), visually inspected (zero text, BR06-clean), 93 tests (21 stills total across 4 draft episodes), owner-reported Brave check passed | D06/D07 review before marking `published` |
| Passage-based Wave 2 — Al-Ghasyiyah `88:17–20` stills (complete 4/4) | Complete draft (D06/D07 review pending) | 4 calm `16:9` desert/sky/mountain/plain JPEGs in `public/media/ghasyiyah-88-17-20/` + SHA-256 `manifest.json` (`status: "draft"`), visually inspected (zero text/riders/humans, BR06-clean), 94 tests (25 stills across 5 draft episodes) | D06/D07 review before marking `published` |
| `/explore` draft thumbnails & filters | Complete locally (Brave check passed) | `ExploreDraftSection.tsx`, `VISUAL_CATEGORY_LABELS`, `getEpisodeThumbnailUrl`, `isDraftComplete`, `filterDraftEpisodes`, semantic tokens only, 94 tests (zero hardcoded colors, 180/180 WCAG pairs), owner-reported Brave check passed | None |
| Home `ContinueReadingCard` & `/quran` quick jump | Complete locally (Brave check passed) | `ContinueReadingCard.tsx`, `parseVerseJump`, `getLastReadEntry`, `QuranDirectory.tsx`, 92 tests (zero hardcoded colors, 180/180 WCAG pairs), owner-reported Brave check passed | None |
| Passage-based visual episode architecture & continuity | Complete locally (Brave check passed) | [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), `formatEpisodeRange`, `getEpisodeVersePosition`, `computeEpisodeProgress`/`computeEpisodeSceneIndex`, `WatchStage.tsx` (`key={draft.id}` continuity), `ScenePreviewStage.tsx` progress bar, `ExploreCatalog.tsx`, 93 tests, owner-reported Brave check passed | None |
| Passage-based visual episode roadmap (draft) | Complete (docs only; uncommitted) | [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md) covering Waves 1–3 (`67:1–5`, `55:19–25`, `21:30–33`, `78:6–16`, `88:17–20`, `93:1–11`, `18:10–22`, `105:1–5`, `2:255`) + excluded categories; zero assets generated | D06/D07 review before producing new assets |
| F02 | Not started | [Approved source route and scope](../adr/002-f02-sources-and-scope.md) and [draft LPMQ request](lpmq-offline-permission-request.md) | Source verification authority and applicable rights evidence |
| F03–F11 | Not started | None | Dependencies |

## F00 — 2026-12-31

- Changed `docs/development/f00-assessment.md` and this ledger.
- Reviewed the root guidance and all documentation under `docs/` using `rg --files` and `cat`.
- Commit unavailable. `git status --short --branch` reported that the directory is outside a Git repository.
- Application tests unavailable because this workspace has no application or test runner. Source validation, religious approval and deployment have not taken place.
- The owner approved the baseline and D05 split on 2026-12-31. The remaining production decisions under D05 and all other decisions are tracked in the decision register.

## F01 — 2026-12-31

- Added the Indonesian Next.js PWA shell in `app/`, manifest and provisional icons in `public/`, static service worker build and tests in `scripts/`, pinned tooling and lockfile, and the GitHub Actions workflow. Updated the README, F00 assessment, decision register and ledger, and recorded ADR 001.
- On Node.js 24.24.0, `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed. Both Node tests passed. The workflow YAML parsed and includes all five commands.
- Brave 152 on loopback reported no manifest or installability errors. Verified the 390 px layout, offline reload served by the active worker, reconnect, and guest rendering with JavaScript and service workers disabled.
- No commit or hosted CI run. This workspace has no Git metadata or connected repository.
- Next task is F02 after the owner approves D01 and D02 and provides or identifies the verified sources and rights records.

## F02 preparation — 2026-12-31

- Reviewed publisher documentation and inspected the Tanzil metadata XML for edition counts and boundaries. Recorded the [source and rights proposal](d01-d02-source-proposal.md) and linked it in the decision register.
- No application code, content imports or tests in this research step. No commit available in this workspace.
- The owner approved the source route and F02 scope on 2026-12-31. Recorded that approval in ADR 002 and updated the decision register, source proposal and ledger.
- Drafted the LPMQ request. Next step is owner review of the draft and confirmation of the applicable source and rights evidence. The request has not been sent.
- Prepared the unsent email as a local `.eml` draft and verified the To and Cc fields and embedded PDF. Sender details remain to be completed before sending. F02 has not started.

## Pre-F02 — 2026-12-31

- The owner approved dummy-only development and deferred the LPMQ request. Recorded the scope and gates in ADR 003.
- Added the fixture, validator, pack generator, IndexedDB download and recovery prototype, and tests in `scripts/pre-f02/`. Updated the PWA shell test, npm scripts, TypeScript config, ignore rules, README and roadmap.
- `npm run lint`, `npm run typecheck`, `npm run pack:dummy`, `npm run build` and `npm test` passed on Node.js 24.24.0. All five tests passed. `shasum -a 256` matched the generated manifest. The fixture pack was absent from the production export.
- A local Brave browser test confirmed successful download and update, offline reads from IndexedDB, reconnect and retry, and preservation of the previous pack after checksum failure, interrupted download, HTTP failure, forced transaction abort, and stale or conflicting versions. The prototype has no public PWA entry point.
- No commit available in this workspace. F02 remains unstarted. The next step is to confirm the qualified reviewer and obtain the applicable source and rights evidence before importing real content. The LPMQ request remains deferred and unsent.

## Pre-F02 reader — 2026-12-31

- Added the Indonesian reader, navigation logic, navigation tests and loopback-only server in `scripts/dummy-reader/`. Updated npm scripts, TypeScript config, the shell test, README, ADR 003 and the roadmap.
- `npm run reader:dummy` generated and verified the dummy pack and served the prototype on `127.0.0.1:3001`. `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All seven tests passed, including the production shell isolation check.
- Brave verified page and juz selectors, a juz start in the middle of a page, active position after switching views, traversal boundaries, keyboard focus, 320 px and 390 px layouts, and the package-load error state.
- The reader prototype uses the verified local dummy pack over HTTP. IndexedDB remains part of the separate Pre-F02 storage prototype. No commit is available. F02 and F03 remain unstarted until their gates are met.

## Pre-F02 reader design and search — 2026-12-31

- Updated `scripts/dummy-reader/` with the reader type and spacing scales, semantic colors, mobile bottom navigation, press and focus feedback, and reduced-motion handling. Added dummy surah search by name or number and last-read restoration with a single browser-local record. Updated the reader documentation, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All nine tests passed. The eight main text/background pairs checked had contrast ratios between 6.21:1 and 14.46:1.
- Brave verified 320 px and 390 px mobile layouts, the desktop layout, 48 px controls, the bottom action bar, keyboard operation, reduced motion, search and its empty state, reload restoration, invalid saved positions and blocked storage. Page and juz navigation checks still pass.
- The local server is running on `127.0.0.1:3001`. F02 and F03 remain unstarted. No commit or hosted CI run is available in this workspace.

## Pre-F02 reader offline — 2026-12-31

- Added reader bookmark controls, an edition-keyed browser-local bookmark store, package download and status controls, and a local-only shell service worker. Reused the Pre-F02 pack verification and IndexedDB storage. Updated the browser layout, unit and isolation tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All ten tests passed. The production export passed the shell isolation check.
- Brave confirmed explicit download, a shell-only cache, add/remove/jump bookmarks, closing and reopening the reader offline, offline reload and navigation, reconnect, a failed update preserving the previous pack, and the offline state before any pack is downloaded. Search, last-read, keyboard and mobile layout checks also passed.
- The local server remains available on `127.0.0.1:3001`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 reader notes — 2026-12-31

- Added the note editor, private per-entry IndexedDB storage, loopback routes for the cached editor code, and a production shell isolation assertion. Updated the README, ADR 003 and roadmap.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All ten tests passed.
- Brave verified distinct notes by entry, reopening and editing after network disconnect, deletion and cancel confirmation, concurrent edits, and blocked notes storage. Observed browser requests contained no note text and performed no network writes. The earlier offline, bookmark, search, navigation and design browser checks also passed.
- The local server is running on `127.0.0.1:3001`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 reader history — 2026-12-31

- Added the local history store, reader dialog and thumb-zone shortcut. The history keeps up to 30 distinct entries per edition, records entry ID, view mode and time, and clears independently of bookmarks, notes and last read. Updated the loopback shell cache, reader controls, unit and isolation tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 12 tests passed.
- Brave verified deduplication and recent ordering, immediate reload after a committed visit, mode restoration, offline recording and reopening, clear confirmation and isolation, reading with history storage blocked, and no network writes. Existing bookmark, note, search, navigation and mobile checks passed.
- The local server remains running on `127.0.0.1:3001`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library — 2026-12-31

- Added the dummy Library route, mobile layouts, a bulk local note reader, and fragment links from bookmarks, notes and history to the reader. Updated the loopback shell cache, README, roadmap, ADR 003 and production isolation tests.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 13 tests passed.
- Brave verified all three collections, empty views, independent notes storage failure, entry and note-editor navigation, history mode restoration, offline reopening and editing, browser Back, and the 320 px layout. Requests contained no private note text and performed no network writes. Existing reader, offline, bookmark, history, note and search checks passed.
- The local server is serving `127.0.0.1:3001/perpustakaan`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library sort — 2026-12-31

- Added newest and numeric surah/ayah ordering, one ranked list for cross-collection searches, and local timestamps for new bookmarks and note saves. Existing bookmark markers and plaintext notes remain readable. Updated the controls, tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 17 tests passed.
- Brave verified sorting across collection types and within filtered results, undated records last, numeric surah/ayah ordering, timestamp changes after editing a note, reset, and offline sorting without network requests. Existing Library and reader checks passed.
- The local server is serving `127.0.0.1:3001/perpustakaan`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library search — 2026-12-31

- Added the Library search controls and collection filter, local query matching, replaceable result views, no-result feedback, and responsive styles. Updated the shell cache, tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 15 tests passed.
- Brave verified combined search and category filters, matches beyond the visible note preview, reset, empty results, independent storage errors, and offline search and note navigation at 320 px and 390 px widths. Search and filtering produced no network requests. Earlier Library and reader checks passed.
- The local server is serving `127.0.0.1:3001/perpustakaan`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library backup — 2026-12-31

- Added Library backup controls, a versioned JSON validator, a full local export, and a merge import for bookmarks, notes and history. Updated the cache routes, production isolation check, unit tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 20 tests passed.
- Brave verified export with a search filter active, offline download and restore, refusal of invalid data before writing, cancellation, preservation of existing local notes, repeat import, partial storage failure and retry, and the 320 px layout. Backup operations sent no data over the network. Existing Library and reader checks passed.
- The local server is serving `127.0.0.1:3001/perpustakaan`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library backup preview — 2026-12-31

- Added the import preview dialog, local collection comparison, conflict and retention summaries, and reconfirmation when the comparison changes. Updated the loopback shell cache, unit and isolation tests, README, roadmap and ADR 003.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` passed on Node.js 24.24.0. All 22 tests passed.
- Brave verified offline preview and merge, keyboard scrolling and cancel, no writes before confirmation, updated preview after another tab changed a note, retention of local notes, history conflict decisions, and skipped stores when a comparison was unavailable. Existing Library and reader regression checks passed.
- The local server is serving `127.0.0.1:3001/perpustakaan`. No commit or hosted CI run is available. Production F02, F03 and F05 remain gated.

## Pre-F02 library backup conflict resolution follow-up — 2026-12-31

- Completed the in-progress per-item conflict resolution wiring in `scripts/dummy-reader/library-backup-panel.mts` so the preview passes `choices` to `renderBackupPreview`, snapshots selected choices on submit, resets choices when local collections change after preview, and calls `restoreLibraryBackup(edition, current, selected)` without duplicating unavailable-store labels.
- Updated `scripts/dummy-reader/bookmarks.mts` to validate all expected bookmark values before writing any override. Added unit tests in `scripts/dummy-reader/library-backup.test.mts` and `scripts/dummy-reader/bookmarks.test.mts` covering per-item conflict choices, history retention recalculation and expected-value checks. Updated `README.md` and `docs/adr/003-pre-f02-dummy-development.md`.
- Note: `.nvmrc` (`26.13.1`), `package.json` (`engines.node: "26.x"`), `package-lock.json`, `scripts/dummy-reader/{history,notes,library-backup,library-backup-preview}.mts`, and `reader.css` were already updated before this session.
- Fixed history retention double-counting in `scripts/dummy-reader/library-backup.mts`: `excludedHistory` now counts only new (`local === undefined`) backup visits outside the 30-entry cap, and `planBackupImport` exposes `keptHistory`. Updated `scripts/dummy-reader/library-backup-preview.mts` to refresh non-conflict history row labels (`add`/`excluded`) live when conflict choices change, and extended `scripts/dummy-reader/library-backup.test.mts` to cover promoted, replaced-and-dropped, and mixed retention cases.
- On Node.js 26.13.1, `npm run lint` (36 files, 0 warnings), `npm run typecheck`, `npm run build`, and `npm test` (25/25 tests) passed. Smoke-checked `npm run reader:dummy`: HTTP 200 on `/perpustakaan`, `/library-backup-panel.mjs`, `/library-backup-preview.mjs`, `/library-backup.mjs`, `/bookmarks.mjs`, `/notes.mjs`, `/history.mjs`, `/reader.css`, and `/reader-sw.js`, then stopped the temporary server.
- No commit available (not a Git repository). Interactive browser verification of the new conflict dropdowns, keyboard operation, concurrent-tab reconfirmation reset, and offline merge could not run in this session because no browser automation tool is available.
- Follow-up verification complete. On Node.js 26.13.1, `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test` passed (60/60 tests). Brave automation at 320 px verified online and offline import with explicit choices for all three collections, keyboard cancellation, and reconfirmation with reset choices after a change in another tab. No writes occurred before confirmation, and no backup data was sent over the network.
- Updated ADR 001 to reflect the owner's Node.js 26 requirement. The feature is available in the current repository baseline and the verification updates are uncommitted. F02 remains subject to the D01/D02 gates.

## Local private Tanzil corpus — 2026-12-31

- Owner approved ADR 004 for private local-only development using unaltered Tanzil Uthmani v1.1 (`outType=txt-2`) and Tanzil Quran Metadata v1.0 (`quran-data.xml` + `quran-data.js` license header) under `CC BY 3.0`, strictly outside the public PWA export and without LPMQ translation/tafsir.
- Added [ADR 004](../adr/004-private-tanzil-dev-corpus.md), updated `.gitignore` (`.local-corpus/`), `docs/decisions.md`, `docs/development/tasks.md`, `README.md`, `package.json` (`corpus:verify` and test glob), and `scripts/shell.test.mjs` isolation assertions.
- Added `scripts/local-corpus/validate.mts`, `scripts/local-corpus/verify.mts`, and `scripts/local-corpus/validate.test.mts`. Downloaded official upstream files verbatim to `.local-corpus/raw/` and verified byte-for-byte verse text equivalence between plain `txt` and numbered `txt-2` (kept numbered `txt-2` + metadata XML + JS license header).
- Real-corpus validation confirmed `114` surahs, `6,236` ayat, `30` juz starts, `604` page starts, exact `CC BY 3.0` notices, and `112` surahs starting with Basmala excluding 1 and 9 — including the upstream Tanzil Uthmani v1.1 shadda-on-Ba variant (`U+0651`) specifically on surahs `95` and `97`. SHA-256 digests matched `shasum -a 256` and `.local-corpus/manifest.json`:
  - `raw/quran-uthmani-numbered.txt`: `bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8` (`1,370,878 B`)
  - `raw/quran-data.xml`: `8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a` (`77,234 B`)
  - `raw/quran-data.js.head`: `9e9930c592aaa34b5c7a79ff4e99ffdc782263a266090bfe2c49e4ed4bac4ca4` (`25,096 B`)
- On Node.js 26.13.1, `npm run lint` (39 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (28/28 tests), and `npm run corpus:verify -- --check` passed.
- No commit available (not a Git repository). F02 completion and public release remain gated on qualified reviewer sign-off and LPMQ confirmation/permissions.
- Next step: package the verified `.local-corpus/` data into a local-only reader mode (keeping `out/` isolated and retaining `CC BY 3.0` attribution offline) or run the pending manual Brave check on `/perpustakaan`.

## Local Tanzil reader — 2026-12-31

- Added `scripts/local-corpus/build-pack.mts` to verify raw manifest checksums, validate the corpus, and generate `.local-corpus/pack.json` (`1,430,394 B`, SHA-256 `ac3d7c0a0e9549db22e95e7f5b570f5679642e2074618cabcb89a3360eb5a5a7`) plus `.local-corpus/pack.manifest.json`.
- Added the standalone loopback-only Arabic RTL reader in `scripts/local-reader/` (`navigation.mts`, `navigation.test.mts`, `index.html`, `reader.css`, `reader.mts`, `serve.mts`) on `127.0.0.1:3002` — separate from `out/` and the dummy reader on `3001`. Supports 114 surahs / 30 juz / 604 pages, page/verse mode switching preserving active entry, surah search (number, Arabic, transliteration, English), edition-scoped last-read, verbatim `lang="ar" dir="rtl"` display, and full visible `CC BY 3.0` attribution.
- Updated `package.json` (`corpus:pack`, `reader:local`, test glob), `scripts/shell.test.mjs` (isolation assertions for `pack.json`, `pack.manifest.json`, `corpus-pack.json`), `README.md`, and `docs/development/tasks.md`.
- On Node.js 26.13.1, `npm run corpus:pack`, `shasum -a 256 .local-corpus/pack.json`, `npm run lint` (46 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (32/32 tests), and `npm run corpus:verify -- --check` passed. Verified exact verse-by-verse round-trip across all `6,236` verses (`Juz 2` starts at `2:142` on page `22`). Smoke-checked `scripts/local-reader/serve.mts`: HTTP `200` on `/`, `/reader.css`, `/reader.mjs`, `/navigation.mjs`, `/corpus-pack.json`, and `404` on `/missing`.
- No commit available (not a Git repository). Interactive browser visual verification of Arabic font shaping/rendering and mobile layout could not run in this session (no browser automation tool).
- Next step: run a manual Brave check on `http://127.0.0.1:3002` (Arabic shaping, RTL alignment, mode switch, surah search, mobile 320/390 px), and consider adding offline IndexedDB download or local bookmarks/notes to the Tanzil local reader.

## Local Tanzil reader offline & library — 2026-12-31

- Added `scripts/local-reader/storage.mts` and `scripts/local-reader/storage.test.mts` with SHA-256 pack verification (`verifyPackBytes`), atomic IndexedDB pack persistence (`quran-saku-local-corpus`), edition-scoped `localStorage` bookmarks (`quran-saku:local-bookmark:*`), private per-entry IndexedDB notes (`quran-saku-local-notes`, 2,000-char limit and `NoteConflictError`), and reading history (`quran-saku-local-history`, deduplicated, 30-entry cap, independent clear).
- Updated `scripts/local-reader/index.html`, `reader.css`, `reader.mts`, and `serve.mts` with the offline bar, **Tandai ayat**, **Bookmark**, **Catatan**, and **Riwayat** dialogs, plus `/local-reader-sw.js` (shell-only cache via `renderShellWorker` with prefix `quran-saku-local-reader-`) and uncached `/corpus-pack.json` and `/corpus-pack-manifest.json`.
- Updated `scripts/shell.test.mjs` to assert `corpus-pack-manifest.json`, `local-reader-sw.js`, and `storage.mjs` are absent from `out/`, plus `README.md` and `docs/development/tasks.md`.
- On Node.js 26.13.1, `npm run lint` (48 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (36/36 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of `navigation.mts`, `storage.mts`, and `reader.mts`, shell-only SW path list (`["/","/reader.css","/reader.mjs","/navigation.mjs","/storage.mjs"]`), and `verifyPackBytes` against `.local-corpus/pack.json` (6,236 verses).
- Note: skipped restarting port `3002` because PID `2423` was already running `node scripts/local-reader/serve.mts` on `ttys003`; user should restart `npm run reader:local` to pick up the new routes. No commit available (not a Git repository). Interactive Brave verification of offline reload, bookmarks, notes conflict detection, and history could not run in this session.
- Next step: restart `npm run reader:local` and test offline download, bookmarks, notes, history, and Arabic RTL rendering in Brave; or consider adding a local `/perpustakaan` view with search/sort/JSON backup for the Tanzil reader.

## Local Tanzil /perpustakaan — 2026-12-31

- Added `scripts/local-reader/library.html`, `library.mts`, `library-search.mts`, and `library-search.test.mts` to combine bookmarks, private notes, and reading history with local search (reference, surah number/Arabic/transliteration, page, juz, full note text), collection filter, sorting (`Terbaru` with undated last / numeric `Urutan surah`), and independent per-store error handling.
- Added `readNotes` in `scripts/local-reader/storage.mts`, `readerLink` / `parseReaderLink` in `scripts/local-reader/navigation.mts` (with unit tests in `navigation.test.mts`), fragment-link handling on load and `hashchange` in `scripts/local-reader/reader.mts`, header **Perpustakaan** link in `index.html`, responsive library styles in `reader.css`, and `/perpustakaan`, `/library.mjs`, `/library-search.mjs` in `serve.mts` `shellRoutes` (precached by `/local-reader-sw.js`).
- Updated `README.md` and `docs/development/tasks.md`. Isolation assertions in `scripts/shell.test.mjs` already cover `perpustakaan.html`, `library.mjs`, and `library-search.mjs`.
- On Node.js 26.13.1, `npm run lint` (52 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (39/39 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of all five browser modules and SW shell-only precache list (`["/","/perpustakaan","/reader.css","/reader.mjs","/library.mjs","/library-search.mjs","/navigation.mjs","/storage.mjs"]`).
- Note: port `3002` remained in use (not touched); restart `npm run reader:local` to load the new `/perpustakaan` route and updated SW. No commit available (not a Git repository). Interactive Brave verification could not run in this session.
- Next step: restart `npm run reader:local`, test `/`, `/perpustakaan`, search/filter/sort, fragment links to note editor, and offline reopening in Brave; or add local JSON backup/export/import with conflict preview to `/perpustakaan` on port `3002`.

## Local Tanzil library backup — 2026-12-31

- Added `scripts/local-reader/library-backup.mts`, `library-backup-preview.mts`, `library-backup-panel.mts`, and `library-backup.test.mts` using format `quran-saku-local-library` (version 1, 1 MB cap), with strict validation, independent per-store comparison, per-item conflict choices (`Pertahankan lokal` / `Gunakan cadangan`), non-double-counting history retention calculation (`keptHistory`), live `add`/`excluded` row updates, choice snapshot on commit, and reconfirmation with reset when local state changes after preview.
- Extended `scripts/local-reader/storage.mts` with `mergeHistory`, `importBookmarks` (validating all expected entries before writing), `importNotes`, and `importHistory`.
- Updated `scripts/local-reader/library.html`, `library.mts`, `reader.css`, `serve.mts` (added `/library-backup-panel.mjs`, `/library-backup-preview.mjs`, `/library-backup.mjs` to `shellRoutes`), `scripts/shell.test.mjs` (added `library-backup-panel.mjs` isolation check), `README.md`, and `docs/development/tasks.md`.
- On Node.js 26.13.1, `npm run lint` (56 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (44/44 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of all eight browser modules and SW shell-only precache list (`["/","/perpustakaan","/reader.css","/reader.mjs","/library.mjs","/library-backup-panel.mjs","/library-backup-preview.mjs","/library-backup.mjs","/library-search.mjs","/navigation.mjs","/storage.mjs"]`).
- Note: port `3002` remained in use (skipped live bind, did not stop user server); restart `npm run reader:local` to load the updated routes and SW. No commit available (not a Git repository). Interactive Brave verification could not run in this session.
- Next step: restart `npm run reader:local` and run manual Brave checks across `/` and `/perpustakaan` (Arabic RTL, offline download, bookmarks, notes conflict detection, history, search/sort, and JSON backup conflict preview); or review F02 gates (D01/D02 & LPMQ).

## Local Tanzil reader E2E Brave verification — 2026-12-31

- Owner reported all points `1–7` of the manual Brave E2E checklist on `http://127.0.0.1:3002` passed: Arabic RTL rendering/Basmala samples/CC BY 3.0 attribution, 114/30/604 navigation and mode switching, offline download/SW shell-only isolation, bookmarks/notes conflict detection/history, `/perpustakaan` search/filter/sort and direct verse/note links, JSON backup export/import with per-item conflict resolution and reconfirmation reset, and 320/390 px + keyboard layout.
- Updated statuses for the four `Local Tanzil` rows in this ledger. No code changes in this turn; no automated tests re-run since the verified state (`44/44` tests, lint, typecheck, build, `corpus:verify -- --check`).
- Blockers remaining: `Pre-F02 library backup preview` browser re-check on the dummy reader (`3001`), F02 gates (D01 qualified reviewer + LPMQ pentashihan confirmation, D02 written offline permission for Indonesian translation/tafsir), D03 (audio), D04 (code license before GitHub/public repo), and D05 (production hosting/backend/budget).
- Next step: choose whether to (a) complete and review the LPMQ letter (`docs/development/lpmq-offline-permission-request.md`), (b) prepare a private-local Git repository / resolve D04 license choice, or (c) add another local-reader feature (e.g., Arabic text search / verse jump or font-size controls for comfortable reading).

## Local Tanzil reader reading prefs & quick jump — 2026-12-31

- Added `scripts/local-reader/preferences.mts` and `preferences.test.mts` for validated, storage-fault-tolerant Arabic font size (`sm` / `md` / `lg` / `xl`) and theme (`light` / `sepia` / `dark`) preferences persisted under `quran-saku:local-reader:prefs` and applied on both `/` and `/perpustakaan`.
- Added `parseVerseJump` in `scripts/local-reader/navigation.mts` (with unit tests in `navigation.test.mts`) supporting `surah:ayah` (e.g., `2:255`), alternate separators, and single surah numbers with clear Indonesian validation errors.
- Updated `scripts/local-reader/index.html`, `reader.css`, `reader.mts`, `library.mts`, `serve.mts` (added `/preferences.mjs` to `shellRoutes`), `scripts/shell.test.mjs` (added `preferences.mjs` isolation check), `README.md`, and `docs/development/tasks.md`.
- On Node.js 26.13.1, `npm run lint` (58 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (47/47 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of all nine browser modules and SW shell-only precache list (`["/","/perpustakaan","/reader.css","/reader.mjs","/library.mjs","/library-backup-panel.mjs","/library-backup-preview.mjs","/library-backup.mjs","/library-search.mjs","/navigation.mjs","/preferences.mjs","/storage.mjs"]`).
- Note: port `3002` remained in use (skipped live bind, did not stop user server); restart `npm run reader:local` to load `/preferences.mjs` and updated SW. No commit available (not a Git repository). Interactive Brave check for the new themes, font sizes, and jump form could not run in this session.
- Next step: restart `npm run reader:local` and test themes (`Terang`/`Sepia`/`Gelap`), Arabic font sizes, and quick jump (`2:255`, `36`, invalid input) in Brave; or consider initializing a private local Git repository (without LICENSE until D04) / completing the LPMQ letter.

## Local Tanzil Arabic verse search — 2026-12-31

- Added `scripts/local-reader/arabic-search.mts` and `arabic-search.test.mts` using a derived in-memory index (separate from verbatim display text) that strips harakat/tashkeel/Quranic marks, normalizes alef/ya/hamza variants, and indexes both stripped and alef-expanded forms of Uthmani dagger alif (`U+0670`) so standard keyboard queries like `الرحمن`, `الحمد`, `موسى`, `الكتاب`, `ابراهيم`, and `مالك` all match cleanly without modifying canonical text.
- Wired the **Cari ayat** button and dialog into `scripts/local-reader/index.html`, `reader.css`, and `reader.mts` with an **Abaikan harakat & variasi huruf Arab** toggle (on by default), 50-result render cap with full match count, verbatim RTL snippets, and history recording on click.
- Updated `scripts/local-reader/serve.mts` (added `/arabic-search.mjs` to `shellRoutes`), `scripts/shell.test.mjs` (added `arabic-search.mjs` isolation check), `README.md`, and `docs/development/tasks.md`.
- On Node.js 26.13.1, `npm run lint` (60 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (50/50 tests), and `npm run corpus:verify -- --check` passed. Real-corpus benchmark built the 6,236-verse index in `34.1 ms` with queries in `1.84–3.20 ms` (`الرحمن`: `159`, `الحمد`: `28`, `موسى`: `131`, `الكتاب`: `162`, `ابراهيم`: `51`, `مالك`: `13` loose matches; `0` exact unvowelized). Verified transpilation of all ten browser modules and SW shell-only precache list.
- Note: port `3002` remained in use (not touched); restart `npm run reader:local` to load `/arabic-search.mjs` and updated SW. No commit available (not a Git repository). Interactive Brave check for **Cari ayat** could not run in this session.
- Next step: restart `npm run reader:local` and test **Cari ayat**, themes, font sizes, and quick jump in Brave; or consider initializing a private local Git repository (without LICENSE until D04) / completing the LPMQ letter.

## Local private Git repository initialized — 2026-12-31

- Initialized a private local Git repository on branch `main` (no remote configured, no `LICENSE` added while D04 remains pending).
- Confirmed `.gitignore` excludes `.local-corpus/`, `.pre-f02/`, `node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `*.tsbuildinfo`, and `.DS_Store`. Scanned staged files for common secret patterns (none found).
- Created root commit `4ed3810` (`Initial local baseline: PWA shell, pre-F02 dummy and private Tanzil reader`, 96 files). No code changes or test re-runs in this step.
- Next step: run manual Brave checks for the latest local Tanzil reader features (**Cari ayat**, themes, font sizes, quick jump), or review/decide D04 license and D01/D02 LPMQ letter.

## Local Tanzil reader compact layout — 2026-12-31

- Refactored `scripts/local-reader/index.html`, `reader.css`, and `reader.mts` to keep focus on Quran text: compact header, single-row sticky quick toolbar (`‹`, active ref/page/juz, `›`, `A−`, `A+`, theme cycle button, **Cari ayat**), and a collapsed-by-default `<details>` panel (**Navigasi lengkap & pengaturan**) holding offline download, surah/juz/page selectors, quick jump, full size/theme selects, reading mode, surah search, and bookmark/note/history buttons.
- Added `stepArabicSize`, `cycleReaderTheme`, and `themeLabel` helpers in `scripts/local-reader/preferences.mts` with unit tests in `preferences.test.mts`.
- On Node.js 26.13.1, `npm run lint` (60 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (51/51 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of `preferences.mts` and `reader.mts`.
- Owner confirmed the compact layout looks good and manual Brave checks passed for the sticky quick toolbar, themes, `A−`/`A+`, and **Cari ayat** on 2026-12-31. Committed locally on branch `main`.
- Next step: run a quick spot-check on `Lompat cepat` (`2:255`) or move on to pending project gates (D01/D02 LPMQ letter and reviewer, D04 license choice before public repo, or D03 audio source planning).

## D04 resolved (AGPL-3.0, LICENSE, CONTRIBUTING) — 2026-12-31

- Owner confirmed all D04 terms: copyright holder `Sabbana Azmi` (`2026`), contribution policy **DCO (`inbound=outbound`)**, and private security contact `sabbana.a7@gmail.com`.
- Added official verbatim GNU **AGPL-3.0** text to `LICENSE` (from `https://www.gnu.org/licenses/agpl-3.0.txt`, `661` lines, `34,523 B`), updated `CONTRIBUTING.md`, `docs/adr/005-d04-agpl-license.md`, `docs/decisions.md`, and `README.md`.
- Scope boundary preserved: AGPL-3.0 applies to application source code only, never to third-party Quran/reference/media content.
- No application code changes; run repository checks and commit cleanly to local branch `main` (no push/remote).
- Next step: proceed with remaining gates when ready (D01/D02 LPMQ letter and reviewer, D03 qari audio sources, or D05 production hosting/budget).

## UI/UX polish & design-token harness — 2026-12-31

- Upgraded `scripts/local-reader/reader.css` around all six design principles: visual hierarchy (elevated translucent sticky toolbar, inline-start active verse accent bar, clear metadata subordination), 4 px-based rem spacing scale (`--space-1`..`--space-12`), semantic type scale (`--type-display`..`--type-micro`), WCAG AA-verified semantic colors across `light`/`sepia`/`dark`, mobile thumb zone (`<= 40rem`: fixed bottom `.quick-toolbar` with `safe-area-inset-bottom`, bottom-sheet dialogs, 48 px targets), and eased micro-interactions (`140–200 ms`, tactile press scale, rotating `<details>` chevron, dialog/sheet entry animations, status pop-in) disabled under `prefers-reduced-motion: reduce`.
- Harmonized the public F01 shell in `app/styles.css` with the same warm neutral/forest-green palette, spacing tokens, hover/focus cues, and reduced-motion safeguards. Documented the local reader UI system in `docs/design-system/visual-identity.md`.
- Added automated harness `scripts/local-reader/design-tokens.test.mts` (picked up automatically by `npm test` and GitHub Actions CI) verifying required tokens, `--tap >= 48px`, WCAG AA (>= 4.5:1) contrast across `light`, `sepia`, `dark`, and `app/styles.css`, mobile thumb-zone/bottom-sheet rules, and reduced-motion safeguards.
- On Node.js 26.13.1, `npm run lint` (61 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (55/55 tests), and `npm run corpus:verify -- --check` passed.
- Changes remain uncommitted on `main` ready for visual inspection in Brave (desktop and 320/390 px mobile).
- Next step: inspect `localhost:3002` (restart `npm run reader:local` + `Cmd+Shift+R`) on desktop and mobile widths, then commit & push if satisfied, or proceed to D03 audio source proposal.

## Self-hosted OFL Arabic fonts — 2026-12-31

- Added three self-hosted Quran-capable Arabic fonts under **SIL Open Font License, Version 1.1** in `scripts/local-reader/fonts/` with verbatim `OFL.txt` license notices (zero external CDN):
  - `Amiri-Regular.ttf` (`421 KB`, SHA-256 `ab391c4147d054c48976e98322ad0eefe1427aa0e0502a12a4c75d80a70cfcd7`)
  - `ScheherazadeNew-Regular.ttf` (`324 KB`, SHA-256 `794bac8dc9e83d1d620bc471ea694f5f31d0965ce8006490a79dfc51a2d283b3`)
  - `NotoNaskhArabic.ttf` (`300 KB`, SHA-256 `67b5a525a661b607971fbd3f96a81b89d3a768e74534fca84f18ac97e6fab72f`)
- Extended `scripts/local-reader/preferences.mts` and `preferences.test.mts` with `arabicFont` (`amiri` default, `scheherazade`, `noto`, `system`). Added `@font-face` rules and selector tokens in `reader.css`, **Font Arab** dropdown and OFL license links in `index.html`, event wiring in `reader.mts`, font/license routes in `serve.mts` `shellRoutes` (precached by `/local-reader-sw.js`), isolation checks in `scripts/shell.test.mjs`, and OFL/no-CDN checks in `scripts/local-reader/design-tokens.test.mts`.
- On Node.js 26.13.1, `npm run lint` (61 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (56/56 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation and SW shell precache (`6` `/fonts/*` routes included, no corpus pack).
- Owner approved the UI/UX polish and self-hosted OFL Arabic fonts in Brave on 2026-12-31. Committed and pushed to `origin/main`.
- Next step: research and draft the D03 proposal (qari audio sources, offline licensing, and ayah timing sources) before F04.

## D03 audio & timing proposal — 2026-12-31

- Researched official terms and technical capabilities across five ecosystems (Quran Foundation API / Content Sync, AlQuran Cloud / Islamic Network CDN, MP3Quran API v3 + `ayat_timing`, EveryAyah, and QUL by Tarteel). No audio files downloaded or imported.
- Wrote `docs/development/d03-audio-proposal.md` comparing audio granularities (ayah-by-ayah vs surah gapless + timing JSON), offline/redistribution constraints, underlying reciter copyright realities, timing verification requirements (including Basmala and Al-Anbiya `21:33` for F06), and open owner decisions. Linked in `docs/decisions.md`.
- No code changes in this research step; run `npm run lint` and check `git status`.
- Next step: owner chooses 2+ Hafs reciters, audio format, clearance route, and whether to prototype F04 player/switch/fallback logic with synthetic local audio fixtures first.

## Local F04 synthetic audio prototype — 2026-12-31

- Committed D03 proposal + [ADR 006](../adr/006-f04-synthetic-audio-prototype.md) as `4bc1e9c` on local branch `main`.
- Added `scripts/local-reader/audio.mts` (cue validator, `cueForTime`, `timeForAyah`, `resolveTrackSwitchTime`, `formatDurationMs`), `scripts/local-reader/audio-fixtures.mts` (in-memory deterministic 16-bit mono PCM WAV generator producing two distinct-tempo synthetic test signals for Surah 1 Al-Fatihah: `fixture-qari-a` `11,680 ms / 186,924 B`, `fixture-qari-b` `18,140 ms / 290,284 B`, zero binary bloat in Git), `scripts/local-reader/audio-panel.mts`, and `scripts/local-reader/audio.test.mts`.
- Wired `#audio-bar` into `index.html`, `reader.css`, `reader.mts`, and `serve.mts` (HTTP `Range` `206` support for smooth audio seeking; `/audio-manifest.json` and `/audio/*.wav` excluded from SW shell precache). Added isolation assertions in `scripts/shell.test.mjs`. Clearly labeled in the UI as synthetic test signals — not authentic qari recitation.
- On Node.js 26.13.1, `npm run lint` (65 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (60/60 tests), and `npm run corpus:verify -- --check` passed. Verified transpilation of `audio.mts`, `audio-panel.mts`, and `reader.mts`, and SW exclusion of audio binaries.
- Owner verified play/pause, scrubber seeking, verse-preserving switching between `Fixture A` and `Fixture B`, and unavailable fallback on Surah 2+ in Brave on 2026-12-31. Committed and pushed to `origin/main`.
- Next step: proceed with D03 real Hafs reciter selection & per-reciter rights clearance, D01/D02 LPMQ letter & reviewer, or D06/D07 preparation for the Al-Anbiya `21:33` cinematic POC (F06).

## F06 draft spec & Al-Anbiya 21:33 storyboard skeleton — 2026-12-31

- Reviewed `docs/architecture/cinematic-timeline.md`, `docs/governance/visual-standard.md`, and `docs/product/business-rules.md`.
- Added `docs/development/f06-anbiya-21-33-spec.md` covering the draft v1 manifest JSON schema (integer ms, separate recording cues per BR08, separate subtitle/translation overlay per BR03, still fallbacks, `recitation-only-no-music-pending-d06`), runtime/fallback invariants, a 5-scene neutral storyboard skeleton for **Al-Anbiya `21:33`** (zero tafsir claims, zero invented translations/timings, explicit not-to-scale & rotation-vs-orbit guards, BR06 exclusions), test checklist, and D01/D02/D03/D06/D07 gates. Linked from `docs/development/tasks.md`.
- No assets generated, no code changes, and no audio/media downloaded. Changes remain uncommitted on `main`.
- Next step: run `npm run lint` to confirm cleanliness, then commit the F06 draft spec or continue resolving D01/D02/D03/D06/D07 gates.

## Display-only Basmala separation — 2026-12-31

- Added `splitBasmalaForDisplay` in `scripts/local-reader/navigation.mts` (with unit tests in `navigation.test.mts`) to separate the leading Basmala visually onto a centered line below the surah banner for ayah 1 of surahs `2..114` (except surah `9`), while keeping canonical `entry.text` and `.local-corpus/` **100% untouched** (`basmala + " " + verse === entry.text`). Explicitly handles the upstream Tanzil Uthmani v1.1 shadda-on-Ba variant on surahs `95` and `97`.
- Updated `scripts/local-reader/reader.mts` and `reader.css` to render `.surah-basmala` centered above the ayah 1 card in both page and verse views. Surah `1` (`Al-Fatihah 1:1`) and Surah `9` (`At-Tawbah 9:1`) remain unchanged.
- On Node.js 26.13.1, `npm run lint` (65 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (61/61 tests), and `npm run corpus:verify -- --check` passed. Verified lossless display split across all `112/112` applicable surahs (`0` bytes altered across `6,236` verses).
- Changes remain uncommitted on `main` (alongside the F06 draft spec).
- Next step: hard-reload `localhost:3002` (restart `npm run reader:local`) to inspect `1:1`, `2:1`, `9:1`, `95:1`, and `106:1`, then commit and push to `origin/main`.

## Design System Harness v1.0 — Milestone A — 2026-12-31

- Owner approved Design System Harness v1.0 with `sakinah` as default proposed theme, all 6 proposed themes (`sakinah`, `sandstone`, `olive-garden`, `ocean-mist`, `pearl-mauve`, `midnight-emerald`) × `light`/`dark`/`system`, and `system-ui` for UI font.
- Added `app/styles/tokens.css` (mirrored verbatim with `docs/design-system/tokens.css`; updated header comment to reflect Milestone A), `app/styles/components.css` (semantic tokens only), `app/lib/theme.ts` (validation, mode resolution, pre-hydration `THEME_INIT_SCRIPT`), and shared UI primitives in `app/components/` (`ThemeProvider`, `Button`, `ModeSwitch`, `ThemePicker` with native radio groups, `ContentAvailability`, `EmptyState`, `Dialog`, `Skeleton`, and barrel `index.ts`).
- Updated `app/styles.css` (zero hardcoded colors), `app/layout.tsx` (imports tokens/components/styles, `suppressHydrationWarning`, pre-hydration theme script, `ThemeProvider`), `package.json` (`test` script now runs `scripts/design-system.test.mts`), and `scripts/local-reader/design-tokens.test.mts` (updated public shell contrast assertion to read `app/styles/tokens.css`). Kept `app/page.tsx` unchanged and `out/` strictly isolated from `.local-corpus/`, `.pre-f02/`, dummy reader, and local reader artifacts.
- Added `scripts/design-system.test.mts` verifying token parity, required scales and `--tap >= 48px`, `180/180` WCAG 2.2 AA contrast checks (12 palettes × 15 semantic pairs), zero hardcoded colors across `app/styles.css`, `app/styles/components.css`, `app/components/*.tsx`, and `app/page.tsx`, `prefers-reduced-motion: reduce` safeguards, zero external Google Fonts CDN references in `app/`, and `app/lib/theme.ts` unit tests.
- On Node.js 26.13.1, `npm run lint` (78 files, 0 warnings), `npm run typecheck`, `npm run build` (static export `/` and `/_not-found`), `npm test` (67/67 tests), and `npm run corpus:verify -- --check` passed.
- Changes remain uncommitted on `main` (alongside prior uncommitted ADR 001 edit, F06 draft spec, Basmala separation, and Design System Harness docs/skills).
- Next step: Milestone B (responsive `AppShell` with bottom nav / desktop rail plus `/`, `/explore`, `/library`, `/settings` with `ThemePicker` and honest unavailable states, preserving `out/` isolation and capturing screenshots for visual review).

## Design System Harness v1.0 — Milestone B — 2026-12-31

- Built the responsive `AppShell` (`app/components/AppShell.tsx`, `Logo.tsx`, `NavIcons.tsx`, `HomeExperiencePreview.tsx`, updated `index.ts`) with a skip-to-content link, sticky mobile context header + fixed bottom thumb-zone navigation (`< 768px`, `env(safe-area-inset-bottom)`, `>= 48px` targets, `12px` labels), and sticky left rail (`>= 768px`). Styled strictly with semantic tokens and logical CSS properties in `app/styles/components.css` and cleaned global element selectors in `app/styles.css`.
- Wired `AppShell` into `app/layout.tsx` and implemented four public static routes reusing Milestone A primitives: `/` (`Beranda` with interactive `ModeSwitch` and honest `ContentAvailability` states), `/explore` (`Jelajahi` with honest empty catalog & space status), `/library` (`Koleksi` with honest local-only empty collections & offline availability notice), and `/settings` (`Pengaturan` with live `ThemePicker` for all 6 proposed themes × `light`/`dark`/`system` plus accessibility/privacy/license notes).
- Updated `scripts/build-service-worker.mjs` to precache `/explore`, `/library`, and `/settings` alongside `/`, manifest, icons, and `_next/static/**/*`. Extended `scripts/shell.test.mjs` (route assertions, SW offline fetches, and `.local-corpus/`/`tanzil-uthmani`/reader isolation) and `scripts/design-system.test.mts` (zero hardcoded colors across all `app/**/page.tsx` and `app/components/*.tsx`).
- On Node.js 26.13.1, `npm run lint` (85 files, 0 warnings), `npm run typecheck`, `npm run build` (static export `/`, `/_not-found`, `/explore`, `/library`, `/settings`), `npm test` (67/67 tests, 180/180 WCAG 2.2 AA palette pairs), and `npm run corpus:verify -- --check` passed.
- Screenshot visual review could not be automated in this environment: `/opt/homebrew/bin/chromium` exited `126` and headless Brave timed out on `CVDisplayLinkCreate`. A concise manual Brave checklist is provided to the owner.
- Changes remain uncommitted on `main`.
- Next step: run manual visual review in Brave (`320px`, `390px`, `768px`, `1280px`, light/dark/theme switches across `/`, `/explore`, `/library`, `/settings`), decide whether `Quran_Saku_UI_Prototype.html` stays tracked or gitignored, then commit or proceed to the next gate (D01/D02/D03/D06/D07) or Milestone C.

## Design System Harness v1.0 — Milestone C — 2026-12-31

- Applied the shared canonical design tokens (`app/styles/tokens.css`, served at `/tokens.css` and precached by `/local-reader-sw.js`) to the private local Tanzil reader on port `3002` without altering canonical Quran text or `out/` isolation.
- Updated `scripts/local-reader/preferences.mts` (and `preferences.test.mts`) to support all 6 proposed themes (`sakinah`, `sandstone`, `olive-garden`, `ocean-mist`, `pearl-mauve`, `midnight-emerald`) plus `colorMode` (`system`, `light`, `dark`), live `prefers-color-scheme` updates, dark-first `midnight-emerald`, and non-destructive migration of legacy `light`/`sepia`/`dark` preferences (`sepia` → `sandstone` + `light`).
- Refactored `scripts/local-reader/reader.css` to consume `/tokens.css` semantic variables exclusively (**zero hardcoded colors**), keeping self-hosted OFL Arabic `@font-face` rules, Basmala display separation, audio bar, mobile thumb zone, bottom sheets, and reduced-motion safeguards intact. Updated `index.html`, `library.html`, `reader.mts`, `library.mts`, and `serve.mts`.
- Updated `scripts/local-reader/design-tokens.test.mts` (verifies `/tokens.css` links, zero hardcoded colors in `reader.css`, and 12-palette WCAG AA contrast from shared tokens) and `scripts/shell.test.mjs` (asserts `tokens.css` and `reader.css` are not leaked into `out/`).
- On Node.js 26.13.1, `npm run lint` (85 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (68/68 tests), and `npm run corpus:verify -- --check` passed. Live HTTP smoke check against `scripts/local-reader/serve.mts` returned `200` on `/`, `/perpustakaan`, `/tokens.css`, `/reader.css`, `/preferences.mjs`, `/reader.mjs`, `/library.mjs`, and `/local-reader-sw.js` (confirming `/tokens.css` is precached and corpus/audio remain excluded).
- Owner confirmed keeping `docs/design-system/references/Quran_Saku_UI_Prototype.html` tracked in Git and reported Milestone B & C Brave visual checks passed on 2026-12-31. Committed and pushed to `origin/main`.
- Next step: choose the next priority — pending governance gates (D01/D02 LPMQ letter & reviewer, D03 real Hafs qari rights & timing, D06/D07 Al-Anbiya `21:33` cinematic POC approvals) or next local reader/PWA enhancement.

## F02 readiness refinement (D01/D02 & LPMQ draft) — 2026-12-31

- Tightened [lpmq-offline-permission-request.md](lpmq-offline-permission-request.md) (still **unsent**; owner personal placeholders preserved intact): explicitly clarifies **GNU AGPL-3.0** applies to code only (LPMQ content excluded and stored separately), pins **Tanzil Uthmani v1.1** + **Quran Metadata v1.0**, notes SHA-256 offline verification & zero AI modification, and asks for the official correction/edition notification contact and Mushaf Standar Indonesia guidance.
- Added [f02-d01-d02-readiness-checklist.md](f02-d01-d02-readiness-checklist.md) (all gates explicitly `Pending`, zero invented names/approvals) covering pre-send checks, D01 qualified reviewer independence/edition/Basmala (`1:1`, `9:1`, `95:1`, `97:1`)/mid-page juz/OFL font checks, D02 separate translation vs tafsir rights evidence table, and F02 sign-off table + contingency trigger. Linked from `docs/development/tasks.md`.
- Owner populated sender details (`D.I. Yogyakarta`, `31 Desember 2026`, `Sabbana Azmi, S.Kom`, `Product Owner`, `sabbana.a7@gmail.com`), opted to mention the ADR 004 private local development copy and link `https://github.com/sabbana/quransakuku`, and kept `[Nomor telepon]` redacted out of Git history for privacy. Committed and pushed to `origin/main` (still **unsent**).
- Next step: owner confirms official LPMQ submission channel, inserts phone number privately when sending, designates a qualified D01 reviewer, and logs reply references in `f02-d01-d02-readiness-checklist.md`.

## D03 qari, rights & timing verification checklist — 2026-12-31

- Added [d03-qari-timing-checklist.md](d03-qari-timing-checklist.md) (all candidates, permissions, and timings explicitly `Pending` / `Blocked`; **no audio downloaded**, **no permissions claimed**, **no assets generated**). Includes 5 neutral international Hafs *murattal* candidates + 2 blank Indonesian qari slots, per-recording rights evidence matrix (explicitly separated from `GNU AGPL-3.0`), Quran Foundation sync/mirror caveat, technical cue validation invariants, Basmala policy check, 8 mandatory human listening spot-checks (including `2:142`, `9:1`, `21:33`, `95:1`/`97:1`, and page `604`), and D03 sign-off + brief D06/D07 dependency pointer.
- Linked from [d03-audio-proposal.md](d03-audio-proposal.md) and [tasks.md](tasks.md). No code changes.
- Committed alongside the D06/D07 checklist docs and pushed to `origin/main`.
- Next step: owner selects 2+ preferred Hafs candidates (international or Indonesian) and clarifies clearance route.

## D06/D07 review checklist for POC Al-Anbiya 21:33 (F06) — 2026-12-31

- Added [d06-d07-f06-review-checklist.md](d06-d07-f06-review-checklist.md) (all gates explicitly `Pending` / `Blocked`; **no assets generated**, **no tafsir claims**, **no invented prices/reviewers/approvals**). Covers D06 qualified independent reviewer & sound policy, 5-scene neutral storyboard review for Al-Anbiya `21:33` (including rotation-vs-orbit distinction, `Visualisasi tidak berskala`, BR06 exclusions, zero baked-in text, material-change invalidation, and BR05/BR10 withdrawal), D07 provider/rights/privacy/checksum matrix (separated from `GNU AGPL-3.0`), POC budget worksheet, technical/accessibility checks, and sign-off table.
- Linked from [f06-anbiya-21-33-spec.md](f06-anbiya-21-33-spec.md) and [tasks.md](tasks.md). No code changes.
- Committed alongside the D03 checklist docs and pushed to `origin/main`.
- Next step: owner resolves the open decision gates as ready — D01/D02 (send LPMQ request & designate reviewer), D03 (choose 2+ Hafs reciters & verify rights/timing), D05 (hosting/CDN/budget), and D06/D07 (reviewers, sound policy, visual provider & POC budget).

## D05 hosting, CDN & low/zero-cost proposal — 2026-12-31

- Verified current official free-tier limits & egress terms (2026-12-31) across **Cloudflare Pages**, **GitHub Pages**, **Vercel Hobby**, **Cloudflare R2** (`10 GB` Standard, `1M` Class A, `10M` Class B, `$0` egress; `$0.0185/GB-month` for new pay-as-you-go subscriptions effective Jan 1, 2027), **Neon Free** (`1 GB`, `100 CU-hours/mo`, scale-to-zero `5 min`), and **Supabase Free** (`500 MB`, 7-day auto-pause).
- Added [d05-hosting-cdn-proposal.md](d05-hosting-cdn-proposal.md) recommending static-first **Cloudflare Pages + Cloudflare R2** for F02–F06 (`$0/mo` with `*.pages.dev` inside free tier, plus optional custom domain) and deferring Postgres/backend until F08, with security/cost-control checklist and open owner decisions. **No infrastructure provisioned, no accounts linked, no deployment.**
- Owner approved the recommended D05 target bundle on 2026-12-31, recorded in [ADR 007](../adr/007-d05-static-hosting-and-r2-cdn.md) (Cloudflare Pages + R2, `*.pages.dev` first, `$0` target + mandatory billing alert, DB/backend deferred to F08). Updated [decisions.md](../decisions.md) and proposal status. Committed and pushed to `origin/main`.
- Next step: proceed with external gates when ready (D01/D02 LPMQ submission & reviewer, D03 2+ Hafs qari & rights/timing, D06/D07 reviewer/sound policy/visual provider/POC budget), or prepare static security headers (`_headers`) & manifest caching config for Cloudflare Pages.

## Cloudflare Pages security & cache headers (`public/_headers`) — 2026-12-31

- Added [public/_headers](../../public/_headers) (copied verbatim to `out/_headers` on `next build`) aligned with [ADR 007](../adr/007-d05-static-hosting-and-r2-cdn.md): global security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and strict `Content-Security-Policy` with `default-src 'self'`, `connect-src 'self'`, `font-src 'self'`, `worker-src 'self'`; honestly documents `'unsafe-inline'` for Next.js static hydration + `THEME_INIT_SCRIPT`), safe HTML default (`max-age=0, must-revalidate`), and detached `! Cache-Control` overrides for `/sw.js` (`no-cache, no-store, must-revalidate`), `/manifest.webmanifest` (`max-age=3600, must-revalidate`), `/_next/static/*` (`max-age=31536000, immutable`), and `/icon-*.png` (`max-age=86400`).
- Extended [scripts/shell.test.mjs](../../scripts/shell.test.mjs) to parse and assert exact `public/_headers` ↔ `out/_headers` parity, rule order (`/*` first), single-space `! Cache-Control` detachment, CSP directives, 2,000-character Cloudflare line cap, and `/_headers` exclusion from `sw.js`.
- On Node.js 26.13.1, `npm run lint` (85 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (69/69 tests), and `npm run corpus:verify -- --check` passed.
- **No deployment or infrastructure provisioning.** Committed and pushed to `origin/main`.
- Next step: continue resolving external gates when ready (D01/D02 LPMQ submission & reviewer, D03 2+ Hafs qari rights/timing, D06/D07 reviewer/sound policy/visual provider/budget).

## F06 v1 manifest validator (`scripts/f06/`) — 2026-12-31

- Added pure TypeScript validator [scripts/f06/manifest.mts](../../scripts/f06/manifest.mts) and unit tests [scripts/f06/manifest.test.mts](../../scripts/f06/manifest.test.mts), wired into `package.json` `"test"` (`scripts/f06/*.test.mts`). **No assets generated, no media downloaded, no tafsir claims, and `out/` untouched.**
- Enforces schema v1 invariants aligned with [f06-anbiya-21-33-spec.md](f06-anbiya-21-33-spec.md) and **BR01–BR08**: integer ms cues, non-negative/monotonic/non-overlapping/`<= duration_ms`, complete coverage of declared `verse_ranges`, `embedded_text === false`, valid `still_fallback_id` referencing `kind: "still"`, `subtitles[].mode === "separate-overlay-never-baked-into-frames"`, rejection of `PENDING` values/default D06 sound policy outside `draft`, independent reviewer approval (`reviewer_id !== author_id`, ISO timestamp, `decision: "approved"`), `withdrawn` rationale, and BR08 rejection of identical timing arrays reused across distinct non-draft recordings. Includes `resolveCueForTime` (with `reducedMotion` still fallback) and `resolveSwitchCueTime` (verse-preserving switch).
- On Node.js 26.13.1, `npm run lint` (87 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (74/74 tests), and `npm run corpus:verify -- --check` passed.
- Committed and pushed to `origin/main` (no deploy).
- Next step: remaining public-release progress awaits external gates (D01/D02 LPMQ & reviewer, D03 2+ Hafs qari rights/timing, D06/D07 reviewer/sound policy/visual provider/budget).

## Product pivot to EQuran.id API v2 (ADR 008) — 2027-01-01

- Owner decided to pivot Qur’an Saku away from blocking MVP on LPMQ permission/corpus hosting and toward **client-side read-through of `https://equran.id/api/v2`** (surah, ayat, terjemahan, tafsir, audio `01`–`06`), focusing project-owned effort on **illustrative visual/video storytelling (`Watch` / F06)** and complementary local features.
- Recorded [ADR 008](../adr/008-equran-api-v2-pivot.md) and updated [decisions.md](../decisions.md) (superseding ADR 002 for MVP data sourcing while preserving historical ADRs, `.local-corpus/`, and `scripts/local-reader/` untouched). Documented explicit trade-offs: upstream Kemenag/qari copyright caveat (no LPMQ pentashihan claim), no bulk re-hosting/resale, external uptime/rate-limit dependency, surah/ayah-only navigation (no built-in 604-page/30-juz mapping), and CSP update needed when live API fetches are wired into `app/`.
- No application code changed yet in this step; changes remain uncommitted on `main`.
- Next step: implement Phase 1 of the revamped `app/` using `https://equran.id/api/v2` (typed API client + runtime validator + polite IndexedDB cache, CSP update in `public/_headers`, self-hosted OFL Arabic fonts in `public/fonts/`, `/quran` directory, `/quran/[surah]` with Read/Watch/Learn tabs + per-ayah 6-qari audio, and local bookmarks/notes/history).

## EQuran.id API v2 pivot — Phase 1 implementation — 2027-01-01

- Added typed, runtime-validated EQuran.id API v2 client (`app/lib/equran.ts`), polite IndexedDB cache with TTL and stale-offline fallback (`app/lib/equran-cache.ts`), and reading preferences (`app/lib/reading-prefs.ts`: Arabic font/size, Latin/translation toggles, default qari `05`). Canonical `teksArab` preserved verbatim; audio URLs strictly restricted to `https://cdn.equran.id/`.
- Copied all 3 self-hosted **SIL OFL 1.1** Arabic fonts and verbatim `*-OFL.txt` notices to `public/fonts/` (exact SHA-256 parity with `scripts/local-reader/fonts/`), added `@font-face` rules and semantic-token-only styles in `app/styles/components.css`, updated `public/_headers` CSP (`connect-src 'self' https://equran.id`, `media-src 'self' https://cdn.equran.id`, detached `/fonts/*` cache rule), and precached `/quran`, `/quran/baca`, and `/fonts/*` in `scripts/build-service-worker.mjs`.
- Updated `AppShell` (added **Al-Qur’an** `/quran`, 5 balanced bottom-nav tabs), `HomeExperiencePreview` (links directly to `/quran`, `/quran/baca?surah=21&ayah=33&mode=watch`, `/quran/baca?surah=1&ayah=1&mode=learn`), and added `QuranDirectory` (`/quran`) + `QuranReader` (`/quran/baca?surah=n&ayah=m&mode=read|watch|learn`) with Read/Watch/Learn tabs preserving `surah:ayah`, per-ayah 6-qari audio player (**BR07** no autoplay on load, **BR08** verse-preserving switch), honest `16:9` Watch stage with separate DOM subtitle overlay, on-demand Kemenag tafsir via EQuran.id, and visible attribution.
- Added `scripts/equran.test.mts` (wired into `package.json`), updated `scripts/shell.test.mjs` (new routes, OFL font + license verification, updated CSP assertions), and `scripts/design-system.test.mts` (zero hardcoded colors across all 6 pages and 13+ components).
- On Node.js 26.13.1, `npm run lint` (95 files, 0 warnings), `npm run typecheck`, `npm run build` (static export `/`, `/_not-found`, `/explore`, `/library`, `/quran`, `/quran/baca`, `/settings`), `npm test` (**80/80** tests, 180/180 WCAG 2.2 AA palette pairs), and `npm run corpus:verify -- --check` passed.
- Owner reported Phase 1 Brave verification passed without findings on 2027-01-01. Committed and pushed ADR 008 + Phase 1 to `origin/main`.
- Next step: **Phase 2** — local bookmarks, private notes, reading history, search/filter/sort, and JSON backup inside `/quran/baca` and `/library`.

## EQuran.id API v2 pivot — Phase 2 (local library & JSON backup) — 2027-01-01

- Added pure local library & backup logic in [app/lib/user-library.ts](../../app/lib/user-library.ts) (`quran-saku:user-library:v1`, format `quran-saku-user-library` v1, 1 MB cap, 2,000-char notes, 30-entry deduplicated history, conflict-aware merge without double-counting, safe `localStorage` fallback).
- Updated [QuranReader.tsx](../../app/components/QuranReader.tsx) with per-ayah **Tandai** (bookmark toggle), **Catatan** bottom-sheet `Dialog` editor (supporting `?note=1` deep links from `/library`), and automatic local **Riwayat baca** recording (zero network writes per **BR09**).
- Added [LibraryView.tsx](../../app/components/LibraryView.tsx) and wired it into [app/library/page.tsx](../../app/library/page.tsx) with live counts, unified `<search>` + category filter + sort (`Terbaru` / `Urutan surah`), independent **Hapus riwayat** confirmation, and **Cadangan JSON** export/import with per-item conflict preview (`Pertahankan lokal` / `Gunakan cadangan`) and concurrent-tab reset warning.
- Styled strictly with semantic tokens in [app/styles/components.css](../../app/styles/components.css) (zero hardcoded colors) and added [scripts/user-library.test.mts](../../scripts/user-library.test.mts) wired into [package.json](../../package.json).
- On Node.js 26.13.1, `npm run lint` (98 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**84/84** tests), and `npm run corpus:verify -- --check` passed.
- Owner reported Phase 2 Brave verification passed without findings on 2027-01-01. Committed and pushed to `origin/main`.
- Next step: **Phase 3** — illustrative visual episode catalog on `/explore` and validated `WatchStage` player binding for `Tonton` mode in `/quran/baca` (honest unavailable states, no fake video assets).

## EQuran.id API v2 pivot — Phase 3 (visual catalog & WatchStage) — 2027-01-01

- Added pure catalog and manifest guard module [app/lib/visual-episodes.ts](../../app/lib/visual-episodes.ts) enforcing `status === "published"`, `embeddedText === false`, safe URLs (relative or `https://`), valid `stillFallbackId`, and `resolveDisplayAsset` switching to `still` under `prefers-reduced-motion: reduce`. Keeps **Al-Anbiya `21:33`** as an explicitly labeled `draft` 5-scene neutral storyboard (**zero fake video files, zero tafsir claims**).
- Added [ExploreCatalog.tsx](../../app/components/ExploreCatalog.tsx) wired into [app/explore/page.tsx](../../app/explore/page.tsx) (honest `0` published count, transparent draft concept card linking straight to `/quran/baca?surah=21&ayah=33&mode=watch`, and **BR03/BR06/BR07** integrity rules summary).
- Added [WatchStage.tsx](../../app/components/WatchStage.tsx) and wired it into the `Tonton` tab of [QuranReader.tsx](../../app/components/QuranReader.tsx) (16:9 media stage when published, visual hide/show toggle, honest unavailable state when unpublished, separate DOM Arabic + translation subtitle panel, and draft 5-scene storyboard outline for `21:33`). Styled strictly with semantic tokens in [app/styles/components.css](../../app/styles/components.css).
- Added [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) wired into [package.json](../../package.json), and updated `/explore` heading assertion in [scripts/shell.test.mjs](../../scripts/shell.test.mjs).
- Added [AnbiyaPreviewStage.tsx](../../app/components/AnbiyaPreviewStage.tsx) (owner chose Option 1: calm `$0` offline-ready 5-scene conceptual SVG preview for **Al-Anbiya `21:33`** — Earth day/night, Sun, Moon, orbit diagram distinguishing axial rotation from orbit path, and reflective starfield — consuming semantic CSS tokens only so all 6 themes × light/dark adapt automatically, **zero `<text>`/`<tspan>` embedded in SVG frames**, `prefers-reduced-motion` disables ambient animations, clearly labeled *bukan video final*, with manual scene buttons and gentle progress sync while audio plays). Wired into [WatchStage.tsx](../../app/components/WatchStage.tsx) and [QuranReader.tsx](../../app/components/QuranReader.tsx).
- On Node.js 26.13.1, `npm run lint` (103 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**88/88** tests), and `npm run corpus:verify -- --check` passed.
- Owner reported Phase 3 and the 5-scene conceptual SVG `AnbiyaPreviewStage` passed Brave checks on 2027-01-01. Committed and pushed to `origin/main`.
- Next step: produce real reviewed illustrative media assets (stills or motion clips) for `Al-Anbiya 21:33` (and future episodes), validate via `scripts/f06/manifest.mts`, or prepare Cloudflare Pages + R2 deployment when authorized.

## Al-Anbiya 21:33 POC — 5 cosmic documentary still illustrations — 2027-01-01

- Generated 5 calm `16:9` cosmic documentary still illustrations per owner request using `image-generator` (Nano Banana), visually inspected every image (zero text/letters/Arabic/numbers/watermarks, zero depictions of Allah/prophets/humans, calm documentary restraint), and saved to `public/media/anbiya-21-33/` with exact SHA-256 [manifest.json](../../public/media/anbiya-21-33/manifest.json) (`status: "draft"` — **not** marked published while D06 review & D07 provider rights verification remain pending):
  - `scene-01-earth-day-night.jpg` (`534,575 B`, `d2935f780067e15e49a89dc77b40de8690168608cf533decd4cc86b255e2eac1`)
  - `scene-02-sun.jpg` (`474,054 B`, `ab727d69a650dab1c923b83bb8d5dbee4015b4ca4726b3e461722d9c6f8ae6ab`)
  - `scene-03-moon.jpg` (`519,647 B`, `a62178718df40bcf1b382b93a3e548151c761f3fb45927ba629866d018b4b4b8`)
  - `scene-04-orbit.jpg` (`448,337 B`, `16696b6c0c57d530280ebc183a2422fea3b9047106cb6111ab7cd9a6b3a51cf1`)
  - `scene-05-reflective-space.jpg` (`479,412 B`, `686fae08c342e1f3a97690be5733af424b6d7dd96c9d2ea1e2513e0593b75790`)
- Wired stills into [visual-episodes.ts](../../app/lib/visual-episodes.ts) (`previewImageUrl`) and [AnbiyaPreviewStage.tsx](../../app/components/AnbiyaPreviewStage.tsx) (defaults to real 16:9 stills with a clean **Lihat diagram SVG / Lihat ilustrasi** toggle, explicit *Visualisasi tidak berskala · draf belum ditinjau D06* label, and separate Arabic + translation overlay).
- Added `/media/*` detached cache rule in [public/_headers](../../public/_headers), kept `/media/` excluded from `sw.js` precache, and added SHA-256 + `draft` + `embedded_text: false` assertions in [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) and [scripts/shell.test.mjs](../../scripts/shell.test.mjs).
- On Node.js 26.13.1, `npm run lint` (103 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**89/89** tests), and `npm run corpus:verify -- --check` passed.
- Owner verified all 5 Al-Anbiya `21:33` still illustrations in Brave on 2027-01-01. Committed and pushed to `origin/main`.
- Next step: complete D06 independent review & D07 provider terms check before marking `published` or moving media to Cloudflare R2 (`ADR 007`), or expand visual draft episodes to additional pilot ayahs.

## Al-Anbiya 21:33 Watch polish — Ken Burns, cross-fade & theater mode — 2027-01-01

- Added calm 5-variant Ken Burns pan/zoom motion (`18s` gentle drift) and `800ms` opacity cross-fade across the 5 stacked still layers in [AnbiyaPreviewStage.tsx](../../app/components/AnbiyaPreviewStage.tsx) and [app/styles/components.css](../../app/styles/components.css) (semantic tokens only, zero hardcoded colors; all animations, transitions, and transforms disabled under `prefers-reduced-motion: reduce`).
- Added accessible **Mode teater** full-viewport native `<dialog>` (`showModal()`, `Escape` close, focus restore, works reliably on iOS Safari & desktop browsers) pairing the `16:9` stage with a **separate** DOM Arabic + Indonesian translation + qari panel (**BR03**) and compact scene/audio controls. Updated [WatchStage.tsx](../../app/components/WatchStage.tsx) to pass active verse overlay metadata.
- Extended [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) asserting Ken Burns keyframes, cross-fade transitions, Theater `<dialog>` focus/cancel handling, and `prefers-reduced-motion` safeguards.
- On Node.js 26.13.1, `npm run lint` (103 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**90/90** tests), and `npm run corpus:verify -- --check` passed.
- Owner verified Ken Burns, cross-fade, and **Mode teater** in Brave on 2027-01-01. Committed and pushed to `origin/main`.
- Next step: expand illustrative visual POCs to additional ayahs/surahs (reusing `AnbiyaPreviewStage` / generalized `ScenePreviewStage`), or prepare Cloudflare Pages deployment (`ADR 007`) when explicitly authorized.

## Reusable `ScenePreviewStage` & Ar-Rahman `55:19–20` draft stills — 2027-01-01

- Generalized `AnbiyaPreviewStage.tsx` into reusable [ScenePreviewStage.tsx](../../app/components/ScenePreviewStage.tsx) (supporting optional `hasSvgDiagram` so `Al-Anbiya 21:33` retains its SVG toggle while new episodes work cleanly out of the box with Ken Burns, cross-fade, **Mode teater**, hide/show toggle, and audio progress sync). Removed superseded `AnbiyaPreviewStage.tsx` and updated [WatchStage.tsx](../../app/components/WatchStage.tsx) and [app/components/index.ts](../../app/components/index.ts).
- Generated 5 calm `16:9` nature documentary stills for **Ar-Rahman `55:19–20`** (two seas meeting & natural boundary — zero text, zero boats, zero humans, BR06-clean), visually inspected every image, and saved to `public/media/rahman-55-19-20/` with SHA-256 [manifest.json](../../public/media/rahman-55-19-20/manifest.json) (`status: "draft"`):
  - `scene-01-two-seas-aerial.jpg` (`745,074 B`, `7a16c21658019578178ab335d48931368fb3dba2e8aebd35667790fadc34daa7`)
  - `scene-02-distinct-currents.jpg` (`676,518 B`, `6e12fcf6c8b5647bcae6a351e31362f3899fb14fb47c6ad48aa2ae134af33897`)
  - `scene-03-calm-horizon.jpg` (`551,353 B`, `4c67c1f4b216f2e78cf018e0be653d05699fde0ef5efeceaa967d9ad94b27131`)
  - `scene-04-strait-currents.jpg` (`721,509 B`, `b1d63dddba8879ba4e2437bee75d72c04854c9969cc261470e40b762de0a18d1`)
  - `scene-05-ocean-dusk.jpg` (`485,465 B`, `984789481af45b9a8104a07978f598747d5058eee407ee435cdb28086e050fc2`)
- Added `poc-rahman-55-19-20` to [visual-episodes.ts](../../app/lib/visual-episodes.ts) (covering `55:19` and `55:20`) and updated [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) to verify SHA-256 checksums, `status: "draft"`, and `embedded_text: false` across both episodes.
- On Node.js 26.13.1, `npm run lint` (103 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**90/90** tests), and `npm run corpus:verify -- --check` passed.
- Owner verified `ScenePreviewStage` and all 5 `Ar-Rahman 55:19–20` stills in Brave on 2027-01-01. Committed and pushed to `origin/main`.
- Next step: generate 5 draft `16:9` stills for #2 (`Al-Mulk 67:3–4`).

## Al-Mulk `67:3–4` draft stills (partial 3/5 — quota 429) — 2027-01-01

- Generated and visually inspected 3 calm `16:9` sky/cosmic documentary stills for **Al-Mulk `67:3–4`** (zero text, zero forbidden imagery, BR06-clean) and saved to `public/media/mulk-67-3-4/` with SHA-256 [manifest.json](../../public/media/mulk-67-3-4/manifest.json) (`status: "draft"`):
  - `scene-01-layered-atmosphere.jpg` (`505,082 B`, `861836f3a93b0d29df928e3a894cfc5c35667e34ec701789c0a870ada82017ce`)
  - `scene-03-ordered-starfield.jpg` (`985,444 B`, `2f025c9d5513af9ab4fa53d920e81dcfe79acd9c6a84bd81913d01187645921d`)
  - `scene-05-quiet-night.jpg` (`420,675 B`, `47e7e294c63a7b8c07aedc38bf81725d2c642367563fbd31c98e995b64dfe63e`)
- The remaining 2 requested scenes (`scene-02-twilight-canopy`, `scene-04-deep-cosmos-symmetry`) hit **`HTTP 429 RESOURCE_EXHAUSTED`** (generator quota resets after ~`4h 37m`). Not retried.
- Wired the 3 completed scenes cleanly into [visual-episodes.ts](../../app/lib/visual-episodes.ts) (`poc-mulk-67-3-4`, covering `67:3` and `67:4`, zero broken images) and updated [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) to verify SHA-256 across all 13 stills (3 draft episodes).
- On Node.js 26.13.1, `npm run lint` (103 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**90/90** tests), and `npm run corpus:verify -- --check` passed.
- Committed and pushed to `origin/main` (3 completed stills; 2 scenes remain pending quota reset).
- Next step: once image generator quota resets, generate the remaining 2 `Al-Mulk 67:3–4` scenes (`scene-02-twilight-canopy`, `scene-04-deep-cosmos-symmetry`), then continue to `An-Naba 78:6–13` and `Al-Baqarah 2:255`.

## Home `ContinueReadingCard` & `/quran` quick jump — 2027-01-01

- Added `getLastReadEntry()` in [user-library.ts](../../app/lib/user-library.ts) and created [ContinueReadingCard.tsx](../../app/components/ContinueReadingCard.tsx) (exported via [index.ts](../../app/components/index.ts) and wired into [app/page.tsx](../../app/page.tsx)). The card reads the newest visit from local history, returns `null` when history is empty, syncs on window `focus`, and links directly to `/quran/baca?surah=&ayah=&mode=`.
- Added `parseVerseJump()` in [equran.ts](../../app/lib/equran.ts) (supports `surah:ayah`, `.`, `/`, space, or single surah number, validating `1..114` and `ayah <= jumlahAyat` when the surah list is loaded) and wired `<form className="qs-jump-form">` into [QuranDirectory.tsx](../../app/components/QuranDirectory.tsx) with accessible `role="alert"` error messages.
- Styled using semantic design tokens only in [components.css](../../app/styles/components.css) (zero hardcoded colors).
- Added unit tests for `parseVerseJump` in [scripts/equran.test.mts](../../scripts/equran.test.mts) and `getLastReadEntry` in [scripts/user-library.test.mts](../../scripts/user-library.test.mts).
- On Node.js 26.13.1, `npm run lint` (104 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**92/92** tests), and `npm run corpus:verify -- --check` passed. (`pnpm-lock.yaml` had an unrelated pre-existing modification and was left untouched.)
- Owner reported Brave check passed on 2027-01-01 (no findings). Committing and pushing to `origin/main`.
- Next step: resume the remaining 2 `Al-Mulk 67:3–4` scenes once image generator quota resets (~03:12 WIB, 2027-01-02).

## Passage-based visual episode guidelines & seamless WatchStage continuity — 2027-01-01

- Created [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md) documenting the owner-adopted **passage-based visual storytelling** standard (coherent thematic/narrative verse ranges, 3–6 calm scenes, BR03/BR06/BR07/BR08 integrity rules, and expansion notes for current draft POCs) and cross-linked it from [d06-d07-f06-review-checklist.md](d06-d07-f06-review-checklist.md).
- Added pure helpers in [visual-episodes.ts](../../app/lib/visual-episodes.ts): `formatEpisodeRange()`, `getEpisodeVersePosition()`, `computeEpisodeProgress()`, and `computeEpisodeSceneIndex()`.
- Updated [WatchStage.tsx](../../app/components/WatchStage.tsx) to keep stage preferences and `ScenePreviewStage` mounted (`key={draft.id}`) while switching ayahs **within** the same episode, reset only when switching to a different episode (`prevEpisodeIdRef`), and advance scenes across the **full episode range** instead of resetting per ayah.
- Updated [ScenePreviewStage.tsx](../../app/components/ScenePreviewStage.tsx) and [components.css](../../app/styles/components.css) to display episode range context, active ayah position, an accessible passage progress bar (`role="progressbar"`, semantic tokens only, transition disabled under `prefers-reduced-motion: reduce`), and an *Ikuti alur episode* button when manually paused from auto-sync. Updated [ExploreCatalog.tsx](../../app/components/ExploreCatalog.tsx) to display full ranges (`55:19–20`, `67:3–4`).
- Extended [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) testing all new passage helpers, `WatchStage` continuity invariants, `ExploreCatalog` range formatting, and reduced-motion styles.
- On Node.js 26.13.1, `npm run lint` (104 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**93/93** tests), and `npm run corpus:verify -- --check` passed. (No new images generated; `pnpm-lock.yaml` left untouched.)
- Owner reported Brave check passed on 2027-01-01. Committing and pushing to `origin/main`.
- Next step: resume the remaining 2 `Al-Mulk 67:3–4` scenes after image generator quota resets (~03:12 WIB, 2027-01-02), and consider expanding pilot episodes to fuller passage ranges (`67:1–5`, `21:30–33`).

## Passage-based visual episode roadmap (draft) — 2027-01-01

- Created [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md) organizing 9 neutral *passage-based* storyboard skeletons across 3 waves (`Al-Mulk 67:1–5`, `Ar-Rahman 55:19–25`, `Al-Anbiya 21:30–33`, `An-Naba 78:6–16`, `Al-Ghasyiyah 88:17–20`, `Ad-Dhuha 93:1–11`, `Al-Kahfi 18:10–22`, `Al-Fiil 105:1–5`, and `Al-Baqarah 2:255`), explicit BR03/BR06 accuracy guards, and categories intentionally excluded from figurative imagery (e.g. `Al-Ikhlas 112:1–4`, literal unseen/akhirat, fiqih/law).
- Cross-linked from [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md).
- Docs-only change: zero new images generated, zero application code modified, no tafsir/translation invented. Uncommitted.
- Next step: commit & push roadmap docs if approved; after image generator quota resets (~03:12 WIB, 2027-01-02), finish the 2 remaining `Al-Mulk 67:3–4` stills (`scene-02-twilight-canopy`, `scene-04-deep-cosmos-symmetry`) and expand draft ranges once reviewed.

## Al-Mulk `67:1–5` draft stills completed (5/5) — 2027-01-02

- Generated and visually inspected the 2 remaining calm `16:9` sky/cosmic documentary stills after image generator quota reset (zero text, zero forbidden imagery, BR03/BR06-clean), completing all 5/5 stills in `public/media/mulk-67-3-4/` (folder & `content_id: "poc-mulk-67-3-4"` kept stable to avoid URL churn):
  - `scene-02-twilight-canopy.jpg` (`506,459 B`, `831dcdf7dd6b63bd3f22e3498e59e45fcbcbc05a22bea4e62111d3b6afb83a1f`)
  - `scene-04-deep-cosmos-symmetry.jpg` (`552,619 B`, `c821038ef3855e30c1ee29efebd8555d840dcfb95276786b8e52dbee6fa524eb`)
- Expanded passage coverage from `67:3–4` to **`67:1–5`** in [manifest.json](../../public/media/mulk-67-3-4/manifest.json) (`content_version: "0.2.0-draft-stills"`, `status: "draft"`), [visual-episodes.ts](../../app/lib/visual-episodes.ts), [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), and [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md).
- Updated [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) to verify all 5/5 SHA-256 checksums (`15` stills total across 3 draft episodes), range `67:1–5` (rejecting `67:6`), and 1:1 ayah→scene progression across `67:1–5`.
- On Node.js 26.13.1, `npm run lint` (104 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**93/93** tests), and `npm run corpus:verify -- --check` passed. (`pnpm-lock.yaml` left untouched.)
- Owner reported Brave check passed for `Al-Mulk 67:1–5` (5/5 scenes) on 2027-01-02. Committing and pushing to `origin/main`.
- Next step: proceed to Wave 2 roadmap candidate (`An-Naba 78:6–16`) or review existing Wave 1 episodes under D06/D07.

## Wave 2 — An-Naba `78:6–16` draft stills (6/6) — 2027-01-02

- Generated and visually inspected 6 calm `16:9` nature documentary stills for **An-Naba `78:6–16`** (zero text, zero watermarks, zero people/animals/buildings, BR03/BR06-clean) and saved to `public/media/naba-78-6-16/` with SHA-256 [manifest.json](../../public/media/naba-78-6-16/manifest.json) (`status: "draft"`):
  - `scene-01-expansive-earth.jpg` (`848,054 B`, `4d0e60b41c36d313cb9dd9762a1da8041f164b923fde175b2c66dae806e745d9`)
  - `scene-02-steady-mountains.jpg` (`647,284 B`, `17671d4547b077b8868be4fb0fc857d4652ce2b67effd417372556ef99139922`)
  - `scene-03-restful-night.jpg` (`513,174 B`, `b3ebffb9949fd0d845a43200a80ac2c68bd3298b7987a1c9113619645e77586a`)
  - `scene-04-morning-light.jpg` (`840,282 B`, `0343d3b18e96a52880200643981870ab7eae772876a5ad046bc53066843c40d1`)
  - `scene-05-rain-clouds.jpg` (`609,760 B`, `f782324336aef3cf243b7be74f07e52d993b1744b0c93d6ab3b5ee1ecccc8b40`)
  - `scene-06-living-valleys.jpg` (`1,253,953 B`, `6f4f5db1b7135c5be0db43ef2d3b6bb3cc657952da4b1cce73a0e32b03e2bb5c`)
- Wired `poc-naba-78-6-16` into [visual-episodes.ts](../../app/lib/visual-episodes.ts) and updated [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md), and [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) (`21` stills SHA-256 verified across 4 draft episodes).
- On Node.js 26.13.1, `npm run lint` (104 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**93/93** tests), and `npm run corpus:verify -- --check` passed. (`pnpm-lock.yaml` left untouched.)
- Owner reported Brave check passed for `An-Naba 78:6–16` (6/6 scenes) on 2027-01-02. Committing and pushing to `origin/main`.
- Next step: proceed to Wave 2 roadmap candidate (`Al-Ghasyiyah 88:17–20`).

## Wave 2 — Al-Ghasyiyah `88:17–20` draft stills (partial 3/4 — quota 429) — 2027-01-02

- Generated and visually inspected 3 calm `16:9` desert documentary stills for **Al-Ghasyiyah `88:17–20`** (zero text, zero watermarks, zero riders/humans/buildings/vehicles, BR03/BR06-clean) and saved to `public/media/ghasyiyah-88-17-20/` with SHA-256 [manifest.json](../../public/media/ghasyiyah-88-17-20/manifest.json) (`status: "draft"`):
  - `scene-01-desert-camel.jpg` (`628,570 B`, `76cec96842d8db36f11541a5a624ea0caeda2945542a01417ae9fb2823a56e02`)
  - `scene-03-firm-mountains.jpg` (`934,703 B`, `f6c602b3cbb798923873adb5a7e1be4aca596cf09606e99828dd4a362c0deeff`)
  - `scene-04-spread-earth.jpg` (`758,633 B`, `f37c5b1f585cae0003433db3f45b99b9039c04465fcc3384395ef980075cfea6`)
- `scene-02-open-sky` hit **`HTTP 429 RESOURCE_EXHAUSTED`** (generator quota resets after ~`5h`, estimated ~`12:59 WIB`, 2027-01-02). Not retried.
- Wired the 3 completed scenes cleanly into [visual-episodes.ts](../../app/lib/visual-episodes.ts) (`poc-ghasyiyah-88-17-20`, zero broken `<img>`), updated [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md), and [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) (`24` stills SHA-256 verified across 5 draft episodes).
- On Node.js 26.13.1, `npm run lint` (104 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**93/93** tests), and `npm run corpus:verify -- --check` passed. (`pnpm-lock.yaml` left untouched.)
- Committed and pushed to `origin/main` (3 completed stills; 1 scene awaits quota reset).
- Next step: generate `scene-02-open-sky` after quota resets (~`12:59 WIB`, 2027-01-02), or work on non-image UI/UX improvements while waiting.

## `/explore` draft thumbnails & theme/completeness filters — 2027-01-02

- Added `VisualEpisodeCategory` (`kosmos`, `alam`, `gurun`), `VISUAL_CATEGORY_LABELS`, `expectedSceneCount` (set to `4` for partial `poc-ghasyiyah-88-17-20`), `getEpisodeThumbnailUrl()`, `isDraftComplete()`, and `filterDraftEpisodes()` in [visual-episodes.ts](../../app/lib/visual-episodes.ts).
- Created [ExploreDraftSection.tsx](../../app/components/ExploreDraftSection.tsx) (exported via [index.ts](../../app/components/index.ts)) and replaced the inline draft list in [ExploreCatalog.tsx](../../app/components/ExploreCatalog.tsx). Each draft card now displays a lazy-loaded `16:9` Scene 1 thumbnail linking to Watch mode, factual completeness label (`Draf lengkap X/Y` / `Draf parsial X/Y`), theme filter buttons (`Semua tema`, `Langit & Kosmos`, `Alam & Bumi`, `Gurun & Cakrawala`), completeness filter buttons (`Semua status`, `Lengkap`, `Parsial`), and an honest empty state with reset.
- Styled using semantic design tokens only in [components.css](../../app/styles/components.css) (zero hardcoded colors; hover scale inside `@media (hover: hover)` and disabled under `prefers-reduced-motion: reduce`; responsive `>= 640px` horizontal grid).
- Added unit tests in [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) for thumbnail resolution, URL safety, completeness, combined filters, and accessible `aria-pressed` / `loading="lazy"` invariants.
- On Node.js 26.13.1, `npm run lint` (105 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**94/94** tests), and `npm run corpus:verify -- --check` passed. (No new images generated; `pnpm-lock.yaml` left untouched.)
- Owner reported Brave check passed for `/explore` thumbnails and filters on 2027-01-02. Committing and pushing to `origin/main`.
- Next step: generate `scene-02-open-sky` for `Al-Ghasyiyah 88:17–20` once image quota resets (~`12:59 WIB`, 2027-01-02).

## Wave 2 — Al-Ghasyiyah `88:17–20` completed (4/4) — 2027-01-02

- Generated and visually inspected the final remaining scene `scene-02-open-sky.jpg` (`515,461 B`, `64bfa52e660f0121518e6b00392a2294be3f29e8844e4a3441b5b4425f62f012`, calm vast sky over minimal desert horizon, zero text/buildings/humans, BR03/BR06-clean).
- Updated [manifest.json](../../public/media/ghasyiyah-88-17-20/manifest.json) (`content_version: "0.2.0-draft-stills"`, `4/4` complete, `status: "draft"`), [visual-episodes.ts](../../app/lib/visual-episodes.ts), [passage-based-visual-guidelines.md](passage-based-visual-guidelines.md), [passage-based-episode-roadmap.md](passage-based-episode-roadmap.md), and [scripts/visual-episodes.test.mts](../../scripts/visual-episodes.test.mts) (`25` stills SHA-256 verified across 5 draft episodes).
- On Node.js 26.13.1, `npm run lint` (105 files, 0 warnings), `npm run typecheck`, `npm run build`, `npm test` (**94/94** tests), and `npm run corpus:verify -- --check` passed. (`pnpm-lock.yaml` left untouched.)
- Committed and pushed to `origin/main` as requested by owner. Next step: verify `Al-Ghasyiyah 88:17–20` (4/4) in Brave; next roadmap candidate is `Ad-Dhuha 93:1–11` (Wave 2) or `Al-Kahfi 18:10–22` (Wave 3).

Update template: task ID; status; date; changed files; commands and actual results; decisions; blockers; next step.
