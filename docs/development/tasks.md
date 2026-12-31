# Roadmap and executable task gates
| ID | Task | Depends | Acceptance evidence |
|---|---|---|---|
| F00 | Review foundation and decisions | none | Owner approves baseline; blockers recorded |
| F01 | Scaffold PWA and CI | F00,D05 | clean install, lint/typecheck/test/build; installable shell |
| Pre-F02 | Exercise import and offline storage with dummy data | F01, [ADR 003](../adr/003-pre-f02-dummy-development.md) | reproducible fixture pack, checksum and mapping tests, failed update preserves previous pack |
| Pre-F02 reader | Prototype reader, navigation, search and last-read with dummy data | Pre-F02, [ADR 003](../adr/003-pre-f02-dummy-development.md#reader-prototype-extension) | stable entry on mode switch, mid-page juz start, keyboard navigation, mobile design checks, dummy surah search and restore after reload |
| Pre-F02 reader offline | Prototype bookmarks and offline reading with dummy data | Pre-F02 reader | add, remove and open bookmarks, explicit verified download, offline reopen, failed update retains saved pack |
| Pre-F02 reader notes | Prototype private notes per dummy entry | Pre-F02 reader offline | save, edit and delete locally, reopen offline, handle storage and concurrent-edit failures |
| Pre-F02 reader history | Prototype local reading history with dummy data | Pre-F02 reader offline | recent entries in order, reopen and record visits offline, clear history without affecting the local library |
| Pre-F02 library | Combine bookmarks, notes and history in one dummy page | Pre-F02 reader notes, Pre-F02 reader history | three local collections, links to verified entries, independent storage errors, offline reopening |
| Pre-F02 library search | Find and filter items in the dummy Library | Pre-F02 library | combine query and collection filter, search full notes, show no matches and storage errors, work offline |
| Pre-F02 library sort | Order dummy Library search results by date or surah | Pre-F02 library search | cross-collection ordering, numeric surah and ayah, legacy entries without dates, offline sorting |
| Pre-F02 library backup | Export and import all three dummy Library collections | Pre-F02 library sort | validated round trip, safe merge and retry, offline file operations |
| Pre-F02 library backup preview | Review dummy backup contents and conflicts before import | Pre-F02 library backup | per-item decisions, cancel without writes, reconfirm local changes, offline preview |
| Local Tanzil corpus validation | Validate private local Tanzil Arabic + metadata verbatim | [ADR 004](../adr/004-private-tanzil-dev-corpus.md) | SHA-256 manifest, 114 surahs / 6,236 ayat / 30 juz / 604 pages, copyright notices, public PWA isolation |
| Local Tanzil reader | Package and serve local RTL reader on loopback (127.0.0.1:3002) | Local Tanzil corpus validation | verified pack SHA-256, RTL Arabic verbatim display, 114/30/604 navigation, CC BY 3.0 attribution, unit tests and PWA isolation |
| Local Tanzil reader offline & library | Add offline download, bookmarks, private notes and history to port 3002 reader | Local Tanzil reader | SHA-256 atomic IndexedDB download, shell-only SW, edition-scoped bookmarks/notes/history, unit tests and PWA isolation |
| Local Tanzil /perpustakaan | Combine bookmarks, notes and history with search, filter, sort and verse links on port 3002 | Local Tanzil reader offline & library | three collections, independent storage errors, offline reopening, fragment links to verse/note editor, unit tests and PWA isolation |
| Local Tanzil library backup | Add JSON export, import and per-item conflict preview to /perpustakaan on port 3002 | Local Tanzil /perpustakaan | validated backup format, per-item conflict choices, live retention counts, reconfirmation reset on local change, unit tests and PWA isolation |
| Local Tanzil reader reading prefs & quick jump | Add Arabic font size, light/sepia/dark themes and `surah:ayah` jump on port 3002 | Local Tanzil reader | persisted validated prefs across `/` and `/perpustakaan`, jump validation, unit tests and PWA isolation |
| Local Tanzil Arabic verse search | Add derived Arabic search (toggle harakat/tashkeel) on port 3002 without mutating canonical text | Local Tanzil reader | dual dagger-alif search index, exact mode toggle, verbatim display, unit tests and PWA isolation |
| Local F04 synthetic audio prototype | Exercise gapless playback, timing cues, qari switching and fallback on port 3002 | [ADR 006](../adr/006-f04-synthetic-audio-prototype.md) | two synthetic tracks with different durations, verse-preserving switch, unavailable fallback, unit tests and PWA isolation |
| F02 | Corpus import and validation | F01,D01,D02 | [readiness checklist](f02-d01-d02-readiness-checklist.md) & [LPMQ draft](lpmq-offline-permission-request.md); checksums, edition counts/order, verified samples, provenance |
| F03 | Reader and navigation | F02 | page/verse switch preserves verse; guest, RTL, search, keyboard tests |
| F04 | Audio | F03,D03 | [D03 checklist](d03-qari-timing-checklist.md); two licensed qari, pause/seek/switch, fallback tests |
| F05 | Offline and local library | F03 | airplane mode, atomic update, quota, bookmark/note tests |
| F06 | Cinematic POC | F04,D06,D07 | [draft spec & storyboard skeleton](f06-anbiya-21-33-spec.md) & [D06/D07 checklist](d06-d07-f06-review-checklist.md); approved 21:33 storyboard, actual timing, subtitle and reduced-motion tests |
| F07 | Learn and mapping | F02,D06 | reviewed reference content, range mapping, unavailable state |
| F08 | Editorial studio | F06,F07 | RBAC, draft/review/publish/withdraw, audit and invalidation tests |
| F09 | Pilot expansion | F08,D08 | approved pilot assets and licenses; no unreviewed public content |
| F10 | Release readiness | F05,F09,D10 | accessibility, security, restore, cost, browser and offline evidence |
| F11 | Public beta | F10,D04 | owner approval, license, deployment and rollback plan |

F06/F07 may use private fixtures before studio; no public publishing until F08. Each task: inspect, list scope/non-goals, implement minimal change, run tests, report evidence, update progress. Stop on missing gate. No parallel conflicting changes. Release full reading corpus; visual catalog expands progressively.
