# ADR 008 — Pivot to EQuran.id API v2 for Quran, translation, tafsir & audio

**Status:** Accepted by project owner (supersedes [ADR 002](002-f02-sources-and-scope.md) for MVP data sourcing; keeps [ADR 004](004-private-tanzil-dev-corpus.md) local archive untouched until owner decides).  
**Date and approver:** 2027-01-01, project owner in the pivot review conversation

## Context and options

Under [ADR 002](002-f02-sources-and-scope.md), MVP progress was gated on obtaining written offline redistribution permissions and pentashihan guidance from LPMQ before importing Quran translation/tafsir, plus separate per-reciter clearances under D03.

The owner requested pivoting the product concept so development and early release do **not** block on LPMQ permission:

- Fetch **surahs, ayat (`teksArab`, `teksLatin`, `teksIndonesia`), tafsir, and audio** directly from **`https://equran.id/api/v2`** on the client side (with polite client-side caching — **no** bulk mirroring/re-hosting on project R2 storage or Git).
- Refocus Qur’an Saku's **own authored value** on:
  1. **Illustrative visual/video storytelling** (`Watch` / **F06**, synced to verses via separate manifest + still fallbacks).
  2. **Complementary reading & personal features** (clean RTL UI with 6 themes, self-hosted SIL OFL 1.1 Arabic fonts, per-ayah audio playback & switching across 6 qari IDs `01`–`06`, local bookmarks, private notes, reading history, offline per-surah cache, and JSON backup).

Options considered:
1. Remain blocked on LPMQ/per-reciter written permissions before shipping any reading/tafsir features.
2. Pivot to client-side **EQuran.id API v2** consumption with explicit attribution, strict non-commercial/no-resale compliance, and separate project-owned visual/timing layers.

## Decision

The owner selected **option (2)**.

### Scope & architectural boundaries
- **External data source (client-side read-through):**
  - `GET https://equran.id/api/v2/surat` — list of 114 surahs + `audioFull` (`01`–`06`).
  - `GET https://equran.id/api/v2/surat/{id}` — surah detail, `ayat[]` (`nomorAyat`, `teksArab`, `teksLatin`, `teksIndonesia`, per-ayah `audio` `01`–`06`).
  - `GET https://equran.id/api/v2/tafsir/{id}` — surah tafsir (`tafsir[]`: `ayat`, `teks`).
- **No bulk re-hosting or selling:** Do **not** mirror full EQuran.id JSON/audio dumps onto Git or Cloudflare R2. Cloudflare R2 ([ADR 007](007-d05-static-hosting-and-r2-cdn.md)) is reserved for **Qur’an Saku's own original/licensed assets** (illustrative visuals, stills, motion clips, and versioned scene manifests).
- **Explicit attribution:** Always credit **EQuran.id** (and Kemenag RI as upstream source noted by EQuran.id) visibly on Quran, tafsir, and audio screens, including offline cached views.
- **Unchanged integrity & safety rules:**
  - Never alter canonical `teksArab` (**BR02**).
  - Keep sacred text, translation, tafsir, audio, and illustrative visuals **visibly separated** (**BR03**); never bake Arabic or subtitle text into video/image frames.
  - No depiction of Allah or prophets/messengers (**BR06**); label cosmic/illustrative visuals clearly (e.g., `Visualisasi tidak berskala`).
  - No forced autoplay, ads, paywalls, tracking, or mandatory login (**BR07**).
  - Private notes/bookmarks/history remain strictly local in the browser (**BR09**).
  - Per-ayah audio switching uses canonical `surah:ayah` identity (`audio[qariId]`), never raw playback time (**BR08**).

## Acknowledged risks & trade-offs

1. **Upstream rights caveat:** EQuran.id is a third-party aggregator (citing Kemenag RI and *Verse By Verse Quran*). Its public Terms of Service allow app development with attribution and forbid selling data, **but do not constitute direct written LPMQ pentashihan approval or direct reciter-estate licensing**. Do not claim LPMQ endorsement or formal pentashihan status.
2. **External availability & rate limits:** Live browsing depends on EQuran.id uptime, CORS, rate limits, and schema stability. Mitigate via polite client-side IndexedDB caching (on-demand per visited/opted-in surah) and honest offline/error fallbacks.
3. **No built-in 604-page / 30-juz Mushaf layout:** `equran.id/api/v2` is **surah/ayah-centric**; authentic page/juz navigation is deferred unless supplied by a separately verified source.
4. **No built-in millisecond segments inside `audioFull`:** Visual sync for **Watch / F06** uses per-ayah audio playback **or** separately validated integer-ms cue JSON tied strictly to a specific qari ID/recording URL.
5. **Security header update required:** When `app/` integrates live API fetches, update `public/_headers` `CSP` (`connect-src` and `media-src`) to allow **only** `https://equran.id` and `https://cdn.equran.id` (no wildcards).

## Consequences

- LPMQ written permission is **no longer a blocker** for building and testing the revamped MVP features around `https://equran.id/api/v2`.
- Keep `.local-corpus/`, `scripts/local-reader/`, and `docs/development/lpmq-offline-permission-request.md` untouched as historical/backup artifacts until the owner instructs otherwise.
- Update `app/` to deliver the revamped **Qur’an Saku** experience (EQuran.id v2 API client with runtime validation & polite IndexedDB cache, surah directory + reader with Read/Watch/Learn tabs, per-ayah audio switcher, local library/notes/history, and illustrative visual player shell for `21:33` and future episodes).
