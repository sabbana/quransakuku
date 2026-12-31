# ADR 003 — Develop and test the import pipeline with dummy data

**Status:** Accepted  
**Date and approver:** 2026-12-31, project owner in the pre-F02 discussion

## Context and options

F02 depends on D01 and D02. The selected LPMQ source route still needs rights evidence and the project needs a qualified Quran reviewer. We can pause all work or develop the mechanics with fixtures while deferring the permission request.

## Decision

The owner approved pre-F02 development using explicitly labeled synthetic data and deferred the LPMQ request. Scope covers local package generation, checksum validation, record ordering, page and juz mappings, and download and recovery in browser storage. Fixtures and generated packs stay outside the public PWA. Use neutral placeholder strings with no Quran text, translation or tafsir.

## Consequences and validation

The existing [F02 source decision](002-f02-sources-and-scope.md) and D01/D02 gates apply to real imports. Before release, confirm the applicable publication, offline redistribution and pentashihan requirements. Verify that corrupt, interrupted or failed updates preserve the last good dummy pack. Revisit the fixture format after the approved source artifacts are available.

## Reader prototype extension

On 2026-12-31, the owner requested a reader prototype with dummy page and juz navigation. The prototype runs on a separate loopback server, loads the verified dummy pack, and uses edition and entry coordinates to retain position when switching between page and entry views. This work is an additional prototype. The F02 and F03 acceptance gates still apply to the production reader.

The follow-up adds the [reader design principles](../design-system/visual-identity.md#local-dummy-reader), search by dummy surah name or number and one last-read record in local browser storage. The record holds the active entry ID and view mode. The prototype validates the ID against the loaded edition before restoring it. The production local-library architecture remains in [the offline design](../architecture/offline.md).

The owner then requested bookmarks and offline reading for the dummy reader. Bookmarks use an edition-scoped key per entry in the local browser. A local-only service worker caches the reader shell. The reader downloads content on request and reuses the Pre-F02 checksum and IndexedDB transaction before reporting a package ready. The offline reader can open the last valid downloaded pack after the tab closes. This prototype extends the F05 mechanics with dummy data while the production F02, F03 and F05 gates remain in place.

The owner also requested personal notes per dummy entry. Store one plaintext note per edition and entry in an IndexedDB database separate from the downloaded pack. Save and delete through local transactions, and reject changes made from a stale editor when another tab has already updated the note. The reader's shell can open the editor offline. Note data stays on the device.

The reading history prototype keeps the 30 most recent distinct entries per edition in IndexedDB. Explicit entry navigation records the entry, view mode and time. Reload and mode toggle alone do not add visits. The reader reports storage failures without blocking reading. The history dialog can reopen entries offline and clear history separately from bookmarks, notes and last read.

The owner requested a combined Library page for the dummy reader. The loopback route `/perpustakaan` reads the existing bookmark, note and history stores. The shell cache includes the page and its code. Links use a fragment to identify the entry and, where applicable, its saved mode or note editor. Bookmark, note and history data stay in their browser stores.

Library search uses the loaded browser collections and matches entry references, dummy surah names or numbers with the surah label, page and juz labels, and complete personal note text. The collection filter can restrict results to bookmarks, personal notes or reading history. Queries stay in memory and work offline through the cached Library shell.

Library search results across all collections share one order. Newest uses the bookmark creation, latest note save, or last history visit timestamp. Newest places untimestamped legacy records at the end and breaks ties by numeric surah and ayah. Surah order uses the numeric surah and ayah directly. Both orderings are local. Existing bookmark markers and note strings remain readable without inventing dates for them.

The Library can export a versioned JSON backup of the three unfiltered dummy collections and import it locally. Validate the format, edition, entry IDs and records before writing. Import preserves existing bookmarks and notes, and merges the most recent history per entry up to the existing history cap. Each failed store is reported independently. Retrying the same file preserves the merge result. The downloaded file contains private note text. The browser processes backup files locally and the service worker caches their code only.

The import preview compares the validated file against local storage. It shows file contents, matching records, conflicts, merge decisions and history retention effects before confirmation. Each conflicting bookmark, note or history entry lets the reader choose `Pertahankan lokal` or `Gunakan cadangan`, updating retention counts live. A changed comparison requires a second confirmation and resets choices. Imports validate expected local values before writing overrides, and collections that cannot be compared are reported and skipped. The preview stays in browser memory and uses the same local merge policy as import.
