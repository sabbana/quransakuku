# Decision register
Confirmed: free/non-profit, voluntary donations if needed, open source, PWA first, both reading modes, Indonesian first multilingual-ready, multiple qari, Read/Watch/Learn, adaptive photorealistic/artistic visuals, human review, Quran integrity. No ads and optional accounts are baseline principles agreed in discussion.

| ID | Pending decision | Gate |
|---|---|---|
| D01 | **Superseded for MVP by [ADR 008](adr/008-equran-api-v2-pivot.md)** (client-side `https://equran.id/api/v2` read-through; no LPMQ blocker before MVP). Earlier [ADR 002](adr/002-f02-sources-and-scope.md) and [ADR 004](adr/004-private-tanzil-dev-corpus.md) kept as archive. Formal LPMQ pentashihan/endorsement is NOT claimed. | Revisit if claiming pentashihan or hosting own corpus |
| D02 | **Superseded for MVP by [ADR 008](adr/008-equran-api-v2-pivot.md)** (translation & tafsir fetched client-side from `https://equran.id/api/v2` with attribution, no bulk mirroring/resale). Upstream Kemenag copyright caveat recorded. | Revisit before commercializing or re-hosting corpus |
| D03 | [Gapless + timing JSON format](adr/006-f04-synthetic-audio-prototype.md) remains valid for Watch/F06 cues; MVP per-ayah playback (`01`–`06`) may read from `cdn.equran.id` via [ADR 008](adr/008-equran-api-v2-pivot.md). Upstream reciter copyright caveat applies. | Before re-hosting audio on R2 |
| D04 | [AGPL-3.0 resolved](adr/005-d04-agpl-license.md) (`Copyright (C) 2026 Sabbana Azmi`, DCO inbound=outbound, security contact set, verbatim `LICENSE` added). Source code only. | Resolved (public repo push still requires separate authorization) |
| D05 | [F01 scaffold split](adr/001-f01-static-pwa.md) and [target Cloudflare Pages + R2 / `$0` + alert / `*.pages.dev` / defer DB to F08](adr/007-d05-static-hosting-and-r2-cdn.md) approved ([proposal](development/d05-hosting-cdn-proposal.md)). Provisioning, billing account holder, and deployment remain separately gated. | Before applicable provisioning or deployment |
| D06 | Qualified reviewers, review procedure and sound policy | Before content publication |
| D07 | AI providers, asset rights, production budget | Before generation |
| D08 | Pilot surahs, release thresholds, design identity | Before MVP release |
| D09 | Account sync, donation legal/financial governance | Deferred until needed |
| D10 | Performance targets, supported browsers, offline quota | Before release testing |

Proposals are not approved decisions. Record ADR with context, options, decision, consequences, approver and date.
