# ADR 006 — Gapless audio format and synthetic local F04 prototype (D03)

**Status:** Accepted for audio format direction and private local fixture prototyping. Real qari selection and licensing remain gated under D03.  
**Date and approver:** 2026-12-31, project owner in the D03 review conversation

## Context and options

The [D03 proposal](../development/d03-audio-proposal.md) compared ayah-by-ayah MP3s versus gapless surah-level audio paired with millisecond cue timing JSONs. Real qari recordings still require selecting at least two Hafs reciters and verifying per-reciter licensing/offline terms before production use.

## Decision

1. **Selected format direction:** **gapless surah-level audio + millisecond timing JSON** (`startMs`, `endMs` cues per ayah), matching the `cue` entity in [data-model.md](../architecture/data-model.md) and future F06 cinematic timeline sync.
2. **Synthetic local F04 prototype:** Authorized building a local-only audio player prototype on the loopback reader (`127.0.0.1:3002`) using **two deterministically generated synthetic WAV test signals** (distinct pitches and durations/tempos across Surah 1 Al-Fatihah, 7 ayat) so play/pause, seek, verse highlighting, unavailable fallback, and **verse-preserving qari switching** can be exercised without downloading or embedding any real qari audio.
3. **Integrity boundary:** Prototype tracks must be clearly labeled in the UI as **synthetic test signals — not authentic qari recitation** (per [content-policy.md](../governance/content-policy.md)). All prototype audio routes remain strictly outside the public PWA export (`out/`) and outside the service worker shell precache.

## Consequences and validation

Verify cue schema invariants (`startMs >= 0`, `endMs > startMs`, monotonic non-overlapping coverage for every ayah, `endMs <= durationMs`), prove switching between two tracks of different durations preserves the active `surah:ayah` (not raw playback time), and show an honest unavailable fallback for surahs without fixture audio. Real reciter rights, written permissions, checksummed audio assets, and human timing spot-checks remain mandatory before F04 completion or public release.
