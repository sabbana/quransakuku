# F06 Preparation — Cinematic timeline spec & Al-Anbiya 21:33 storyboard skeleton

**Status:** Draft specification only. **No assets generated, no real audio timing, no tafsir claims, and no publication.**  
**Depends on:** F04 (licensed recordings), D01/D02 (approved verse & translation text), D06 (qualified reviewer & sound policy), D07 (AI providers, asset rights & budget). See [d06-d07-f06-review-checklist.md](d06-d07-f06-review-checklist.md).

This draft translates [cinematic-timeline.md](../architecture/cinematic-timeline.md), [visual-standard.md](../governance/visual-standard.md), [business-rules.md](../product/business-rules.md), and [content-policy.md](../governance/content-policy.md) into an implementation-ready technical spec and neutral storyboard skeleton for the proposed **Al-Anbiya `21:33`** proof of concept.

## 1. Technical manifest specification (draft schema v1)

All timestamps are **integer milliseconds**, derived exclusively from the licensed recording version (**BR08**: never reuse timestamps across recordings).

```json
{
  "schema_version": 1,
  "content_id": "poc-anbiya-21-33",
  "content_version": "0.1.0-draft",
  "status": "draft",
  "corpus_release": "PENDING-APPROVED-RELEASE",
  "verse_ranges": [{ "surah": 21, "start_ayah": 33, "end_ayah": 33 }],
  "style": "scientific-cosmic-illustrative",
  "sound_policy": "recitation-only-no-music-pending-d06",
  "assets": [
    {
      "id": "placeholder-scene-01-earth-day-night",
      "kind": "motion-with-still-fallback",
      "still_fallback_id": "placeholder-still-01-earth",
      "mime": "PENDING",
      "bytes": 0,
      "sha256": "PENDING",
      "license": "PENDING-D07",
      "provenance": "PENDING-D07",
      "label": "Ilustrasi — tidak berskala",
      "embedded_text": false
    }
  ],
  "recordings": [
    {
      "recording_id": "PENDING-D03-QARI-A",
      "recording_version": "PENDING",
      "duration_ms": 0,
      "cues": [
        {
          "verse": "21:33",
          "start_ms": 0,
          "end_ms": 0,
          "asset_id": "placeholder-scene-01-earth-day-night",
          "note": "Placeholder only — real timings must come from licensed recording."
        }
      ]
    }
  ],
  "subtitles": [
    {
      "locale": "id",
      "reference_id": "PENDING-D02-APPROVED-TRANSLATION",
      "source_version": "PENDING",
      "mode": "separate-overlay-never-baked-into-frames"
    }
  ],
  "review": {
    "status": "draft",
    "reviewer_id": null,
    "reviewed_at": null,
    "decision": null
  }
}
```

### Required runtime & validator invariants

- **Identity & layers (BR01–BR03):** Reference verses by `edition + surah + ayah`. Keep canonical Arabic text, reviewed translation/subtitles, audio recordings, and visual assets in **separate** attributed layers. Never bake text or Arabic scripture into generated video/image frames.
- **Audio as master clock:** Audio playback position drives active scene and subtitle cues. Pause, seek, buffering, and tab background/resume resynchronize visual and subtitle state immediately.
- **Qari switching (BR08):** Map active position by **verse (`21:33`)**, switch to the target recording's **own** validated cue track, and never carry raw `currentTime` across recordings.
- **Cue validation:** Integer `start_ms >= 0`, `end_ms > start_ms`, monotonic and non-overlapping per recording, `end_ms <= duration_ms`, complete coverage of `verse_ranges`.
- **Honest fallbacks:**
  - Missing/invalid timing → fall back to **Read + audio** (no falsely synchronized video).
  - Missing/failed visual asset → fall back to **still image** or **Read + audio + subtitle**.
  - `prefers-reduced-motion: reduce` → serve **high-resolution stills only** (no pan/zoom/motion clips).
  - Visuals toggleable off at any time; **no forced autoplay** (**BR07**).
- **Audio policy:** **No background music** under recitation by default; sound policy awaits religious review under D06.

## 2. Draft storyboard skeleton — Al-Anbiya `21:33`

> [!NOTE]
> Scene order and visual descriptions below are **neutral structural placeholders** aligned with [visual-standard.md](../governance/visual-standard.md). They contain **no tafsir claims**, **no invented translation**, and **no arbitrary durations**. Real scene cut points must be derived from the licensed qari recording during F06 after D03/D06/D07 approval.

| Scene | Visual focus | Style & restraint | Required label / accuracy guard | Prohibited / avoid |
|---|---|---|---|---|
| **01** | **Day & night on Earth** | Calm documentary view showing the gradual light/shadow terminator across Earth's surface. | Label illustrative/not-to-scale if multiple celestial bodies appear in frame. | Flashing transitions, dramatic storm effects, baked-in text. |
| **02** | **Sun** | Wide, quiet astronomical perspective with soft natural exposure. | Avoid implying modern astrophysical specifics beyond the scene's illustrative scope. | Intense lens-flare spectacle or distracting rapid motion. |
| **03** | **Moon** | Serene view of the Moon against a quiet deep-space backdrop. | Clear visual continuity from Scene 02; provide matching static still for reduced motion. | Fantasy styling or speculative unseen details. |
| **04** | **Orbital motion** | Clean, restrained cosmic diagram or documentary visual showing smooth motion paths. | **Clearly distinguish rotation from orbit** and display **`Visualisasi tidak berskala`** (`Not to scale`). Do **not** claim the verse specifies modern solar-system mechanics. | Misleading astronomy, cluttered diagrams, unapproved scientific assertions. |
| **05** | **Reflective wide space** | Quiet expansive starfield still/slow hold giving calm closure as recitation ends. | Hold clean space for legible separate Arabic + subtitle overlay. | Sudden cuts, background music, promotional/CTA overlays. |

### Absolute content boundaries (**BR06** & policy)

- **No depiction of divine agency** or Allah.
- **No depiction of prophets or messengers.**
- **No text baked into generated frames** (Arabic text and Indonesian subtitle always render via crisp DOM overlays from approved corpus/reference layers).
- **No claim of proven learning benefit** until evaluated via small voluntary user feedback after POC.
- **Do not reuse** these visual assets on other verses without separate contextual review approval.

## 3. F06 verification & test checklist

- **Manifest validator unit tests:** reject float timestamps, negative/overlapping/out-of-bounds cues, missing `still_fallback_id`, `embedded_text: true`, missing license/provenance, and non-`draft` status without reviewer record.
- **Playback sync tests:** play/pause/seek, buffering recovery, tab background/resume, slow network degradation, and missing-asset fallback to Read + audio.
- **Qari switch test:** switching between two licensed recordings of `21:33` maps by verse and swaps cue arrays cleanly (**BR08**).
- **Accessibility tests:** `prefers-reduced-motion` loads stills only; visuals-off toggle works; Arabic text and subtitle overlays maintain WCAG AA contrast and legibility across desktop and 320/390 px mobile.
- **Human review gate (D06):** qualified reviewer (separate from author) signs off on exact verse/translation source, scientific/astronomical accuracy, absence of prohibited imagery, audio/subtitle alignment, and sound policy before moving status from `draft` to `published`.

## 4. Remaining gates before asset generation or F06 coding

1. **D01/D02:** Approved canonical verse & Indonesian translation for `21:33` with written rights.
2. **D03:** Two licensed Hafs recordings covering `21:33` with verified millisecond cues.
3. **D06:** Designated qualified reviewer (separate from author) and confirmed sound policy.
4. **D07:** Approved visual/AI provider terms, asset rights record, and POC budget.
