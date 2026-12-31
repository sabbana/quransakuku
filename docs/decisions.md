# Decision register
Confirmed: free/non-profit, voluntary donations if needed, open source, PWA first, both reading modes, Indonesian first multilingual-ready, multiple qari, Read/Watch/Learn, adaptive photorealistic/artistic visuals, human review, Quran integrity. No ads and optional accounts are baseline principles agreed in discussion.

| ID | Pending decision | Gate |
|---|---|---|
| D01 | [Tanzil source and edition selected](adr/002-f02-sources-and-scope.md); [private local dev import approved](adr/004-private-tanzil-dev-corpus.md). Qualified reviewer and applicable LPMQ requirements to confirm before F02 completion/release. | Before F02 completion / public release |
| D02 | [LPMQ translation and Tafsir Ringkas selected](adr/002-f02-sources-and-scope.md). Exact source artifacts and written offline rights pending. | Before applicable reference import |
| D03 | [Gapless + timing JSON format selected; synthetic F04 prototype approved](adr/006-f04-synthetic-audio-prototype.md) ([proposal](development/d03-audio-proposal.md)). Real Hafs qari, per-reciter rights and timing verification pending. | Before audio production |
| D04 | [AGPL-3.0 resolved](adr/005-d04-agpl-license.md) (`Copyright (C) 2026 Sabbana Azmi`, DCO inbound=outbound, security contact set, verbatim `LICENSE` added). Source code only. | Resolved (public repo push still requires separate authorization) |
| D05 | [F01 scaffold split](adr/001-f01-static-pwa.md) and [target Cloudflare Pages + R2 / `$0` + alert / `*.pages.dev` / defer DB to F08](adr/007-d05-static-hosting-and-r2-cdn.md) approved ([proposal](development/d05-hosting-cdn-proposal.md)). Provisioning, billing account holder, and deployment remain separately gated. | Before applicable provisioning or deployment |
| D06 | Qualified reviewers, review procedure and sound policy | Before content publication |
| D07 | AI providers, asset rights, production budget | Before generation |
| D08 | Pilot surahs, release thresholds, design identity | Before MVP release |
| D09 | Account sync, donation legal/financial governance | Deferred until needed |
| D10 | Performance targets, supported browsers, offline quota | Before release testing |

Proposals are not approved decisions. Record ADR with context, options, decision, consequences, approver and date.
