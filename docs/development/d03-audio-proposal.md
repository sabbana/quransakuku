# D03 — Audio qari, licensing/offline terms, and verse-timing proposal

**Status:** Proposal only (`gapless + timing JSON` selected; synthetic local prototype approved in [ADR 006](../adr/006-f04-synthetic-audio-prototype.md)). Pending owner decision and written per-reciter rights evidence — see [d03-qari-timing-checklist.md](d03-qari-timing-checklist.md). No real audio downloaded or imported.  
**Reviewed:** 2026-12-31

## Requirements & constraints

- **P05 / F04:** At least **two licensed recitations** for release; switching qari must preserve the active **verse (`surah:ayah`)**, not raw playback time.
- **Narration alignment:** Must match **Hafs ‘an ‘Asim** (same narration as the selected Tanzil Uthmani v1.1 corpus).
- **Offline strategy (`docs/architecture/offline.md`):** Media downloads are **opt-in**, show size/progress/cancel/remove, handle quota/eviction, and never force autoplay.
- **Licensing policy (`docs/governance/content-policy.md`):** Code license (AGPL-3.0) does **not** cover audio. Record source URL, rights holder, license/terms, attribution, offline rights, and takedown path **per qari recording**.

## Candidate audio & timing sources

| Source | Audio format | Timing data | Documented terms & offline posture | Key gap / risk |
|---|---|---|---|---|
| **Quran Foundation API** (Quran.com ecosystem) | Surah-by-surah (gapless) **and** ayah-by-ayah | Millisecond **ayah + word segments** (`segments=true`, lookup by ms) | Explicit Developer Terms: general API cache max **7 days**; offline storage permitted via **Content Sync APIs** (resync at least every 7 days when online); end-user recitation audio downloads allowed; **no standalone redistribution** of bundled API packages or mirrors. | Strict platform rules (account/sync compliance, no standalone mirror/repackaging). Verify exact Developer Terms before committing. |
| **AlQuran Cloud / Islamic Network CDN** (`cdn.islamic.network`) | Ayah-by-ayah MP3 | None built-in (verse files themselves bound each ayah) | Free, no API key, explicitly **encourages caching** on developer side to reduce server load; states audio **copyright remains with reciters, estates, or rightsholders**; asks developers to honor takedowns. | Does **not** itself grant rights on behalf of reciters — per-reciter rights/clearance still required. |
| **MP3Quran.net API v3** | Surah-by-surah MP3 (large reciter catalog) | **`ayat_timing` API** (`surah`, `read`) returning `start_time` / `end_time` in ms | Charitable public service; **no formal open-source or CC license published** on the site. Heavy hotlinking discouraged. | Written permission/license clarity pending; verify timing accuracy per reciter/riwayah and Basmala offsets. |
| **EveryAyah.com** | Ayah-by-ayah MP3 | None needed for ayah switch (one file per ayah) | De-facto free archive widely used for non-commercial apps; **no formal unified license text**; copyright remains with original reciters/studios. | Pre-packaged bulk redistribution is risky; honor takedowns and do not rely on implicit terms for public release. |
| **Quranic Universal Library (QUL — Tarteel)** | Surah-by-surah (gapless) **and** ayah-by-ayah | Standardized **ayah & word timestamps** | Resource aggregator; **licenses vary per resource** (`qul.tarteel.ai` requires checking each resource's individual license sheet). | Developer must verify each specific reciter & timestamp dataset with its rights holder. |

*Note on underlying rights:* None of the aggregators above override the copyright held by individual reciters, estates, recording studios, or national broadcasters. Every recording selected for release needs its own documented rights basis.

## Audio granularity trade-offs

| Option | Pros | Cons |
|---|---|---|
| **Ayah-by-ayah MP3 (gapped)** | Exact verse switching (`surah:ayah`) with zero timing drift; simple opt-in offline download per surah/juz; easy per-verse checksums and fallback. | Many small files (6,236 per full qari); slight audible gap between verses unless preloaded/stitched. |
| **Surah-by-surah MP3 (gapless) + timing JSON** | Seamless continuous recitation; only 114 files per qari; matches **F06** cinematic timeline cues (`start_ms`, `end_ms`). | Requires verified millisecond timing map per qari/edition (including **Basmala handling** for surah 1 vs 2–114 vs 9); any mismatch causes highlighting drift. |

**Hybrid option:** Store per-surah gapless audio + verified `cue` JSON for smooth streaming and F06 cinematic sync, OR use ayah-by-ayah files first during F04 for simplest deterministic verse switching and switch to gapless once timing verification is complete.

## Proposed path for owner decision (D03)

1. **Before F04 public release (recommended):**
   - Select **at least 2 Hafs qari** (e.g., one murattal steady pace for beginners, one alternative renowned qari).
   - Verify **each reciter's specific rights sheet / written permission** covering free non-profit web streaming, caching, and opt-in offline device storage, with a documented attribution line and takedown workflow.
   - Pin approved audio files and timing JSONs with **SHA-256 checksums** and store them separately from the app source code and canonical Quran text (object storage/CDN pending D05).
2. **If immediate local F04 development is desired (similar to ADR 003/004):**
   - Record a separate ADR before building the player against **private local fixtures** (synthetic silent/tone audio or small verified sample) so F04 pause/seek/qari-switch/fallback logic can be tested without committing unlicensed audio to Git or `out/`.
3. **Timing verification (mandatory before publication):**
   - Validate ayah boundaries (`start_ms >= 0`, `end_ms > start_ms`, monotonic order, coverage of every verse in the surah, explicit Basmala policy) against the actual audio bytes.
   - Human-spot-check transitions on representative surahs (Al-Fatihah, Al-Baqarah `2:1` / `2:142`, At-Tawbah `9:1`, Al-Anbiya `21:33` for F06, and short Juz 30 surahs).

## Open decisions needed from owner

1. Preferred **2+ Hafs reciters** for MVP (names/styles)?
2. Audio delivery format for F04: **ayah-by-ayah**, **surah-level gapless + timing JSON**, or **hybrid**?
3. Preferred source & clearance route:
   - **Quran Foundation Content Sync / Developer Terms** (strict 7-day sync / no standalone mirror)
   - **Direct per-reciter / studio permission** self-hosted on project CDN (D05)
   - **QUL resource-by-resource license verification** (checking exact sheet per qari)
4. Whether F04 may start with a **private local synthetic/fixture audio prototype** before licensing is cleared.

## References

- [Quran Foundation Content API / Audio & Segments](https://api-docs.quran.foundation/)
- [Quran Foundation Developer Terms](https://quran.foundation/developers/terms) *(verify current URL/text directly before relying on it)*
- [AlQuran Cloud / Islamic Network Terms](https://alquran.cloud/terms-and-conditions)
- [MP3Quran API v3](https://www.mp3quran.net/api/v3/)
- [Quranic Universal Library (QUL — Tarteel)](https://qul.tarteel.ai/)
- [EveryAyah.com](https://everyayah.com/)
