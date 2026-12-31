# ADR 007 — Target static hosting and CDN architecture (D05)

**Status:** Accepted for target architecture and budget posture. **Provisioning, account setup, and deployment remain gated.**  
**Date and approver:** 2026-12-31, project owner in the D05 review conversation

## Context and options

Building on [ADR 001](001-f01-static-pwa.md), the [D05 hosting and CDN proposal](../development/d05-hosting-cdn-proposal.md) compared **Cloudflare Pages**, **GitHub Pages**, and **Vercel Hobby** for the static PWA export (`out/`), **Cloudflare R2** for versioned corpus packs and audio/visual assets, and **Neon Free** vs **Supabase Free** for the future editorial database.

Options were (1) adopt a full backend/database stack immediately, or (2) adopt a static-first, zero-egress architecture for F02–F06 and defer database/backend provisioning until F08.

## Decision

The owner approved option (2) with the following target choices:

- **PWA & static hosting:** **Cloudflare Pages** serving the static export (`out/`).
- **Corpus, audio & visual storage/CDN:** **Cloudflare R2** (S3-compatible, `$0` egress, HTTP `Range` support for gapless audio seeking), kept strictly separate from the `GNU AGPL-3.0` source repository.
- **Initial domain:** Start with **`*.pages.dev`**; custom domain registration is deferred.
- **Initial monthly budget posture:** **`$0` target within free-tier quotas**, with a **mandatory billing alert** configured before linking any payment method or enabling pay-as-you-go. (Free tiers are not guaranteed indefinitely.)
- **Editorial DB & backend API:** **Deferred until F08** (*editorial studio*). **Neon Free** is noted as a current low-cost Postgres candidate to re-evaluate when F08 begins.

## Consequences and validation

- No infrastructure is provisioned, no accounts or payment cards are connected, and no deployment is authorized by this ADR.
- Before provisioning: verify current provider pricing/terms, designate the official billing account holder, separate `dev`/`staging`/`prod` buckets with zero public write access, set `immutable` caching on hashed/versioned assets and short/`ETag` caching on `manifest.json` (BR05/BR10), and confirm D01/D02/D03 gates before uploading any real Quran/reference/audio files.
- Never upload `.local-corpus/` (ADR 004) or `.pre-f02/` to public hosting.
