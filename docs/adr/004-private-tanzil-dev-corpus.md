# ADR 004 — Local private Tanzil Arabic corpus for development

**Status:** Accepted for private local development only. F02 completion and public distribution remain gated.  
**Date and approver:** 2026-12-31, project owner in the pre-F02 continuation conversation

## Context and options

The owner requested real, unaltered Quran Arabic text during local development so reader, navigation and offline mechanics can be tested realistically while the LPMQ request for Indonesian translation/tafsir (D02) and Indonesian pentashihan confirmation (D01) remain pending. Options were (1) scale up synthetic dummy fixtures under ADR 003, or (2) approve a private local-only import of the already-selected Tanzil Arabic and metadata sources under strict isolation rules.

## Decision

The owner approved option (2) with the following boundaries:

- Source limited to **Tanzil Uthmani v1.1** (`outType=txt-2`, numbered `surah|ayah|text` with full copyright footer) and **Tanzil Quran Metadata v1.0** (`quran-data.xml`, plus `quran-data.js` license header notice).
- Preserve all upstream canonical Arabic bytes verbatim without alteration, and keep the full `CC BY 3.0` copyright and attribution notices alongside the local artifacts and manifest.
- Store downloaded artifacts and generated manifests exclusively under `.local-corpus/` (ignored by `.gitignore`) and keep them strictly out of the public PWA export (`out/`), repositories, and deployments.
- Do **not** import LPMQ Indonesian translation or tafsir until written permission under D02 is obtained.
- **F02 remains incomplete** and no content may be published publicly until a qualified Quran reviewer signs off on the edition/boundaries and applicable LPMQ pentashihan/redistribution requirements are resolved.

## Consequences and validation

Validate checksums, copyright notices, 114 surahs, 6,236 ayat matching per-surah counts and sequential order, 30 juz starts, 604 page starts, non-empty verse text, and Basmala conventions (verbatim per Tanzil). Add an isolation assertion in `scripts/shell.test.mjs` ensuring `.local-corpus` artifacts never enter `out/`. If LPMQ later requires Mushaf Standar Indonesia, re-open the edition decision with the owner.
