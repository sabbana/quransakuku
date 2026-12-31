# ADR 005 — Select AGPL-3.0 for application source code (D04)

**Status:** Accepted  
**Date and approver:** 2026-12-31, project owner (`Sabbana Azmi`) in the D04 review conversation

## Context and options

D04 required choosing a code license, contribution policy, and security contact before publishing the repository. Options reviewed were **MIT** (permissive, maximizes reuse and lowers contribution friction), **Apache-2.0** (permissive with explicit patent grant), and **AGPL-3.0** (strong network copyleft requiring modified web/server deployments to publish their source code under the same license).

## Decision

The owner resolved D04 with the following terms:

- **Code license:** **GNU AGPL-3.0** (official verbatim text added at repository root [LICENSE](../../LICENSE)).
- **Copyright notice:** `Copyright (C) 2026 Sabbana Azmi`.
- **Contribution policy:** **DCO (`Signed-off-by`)**, **inbound=outbound** under AGPL-3.0, documented in [CONTRIBUTING.md](../../CONTRIBUTING.md).
- **Private security contact:** `sabbana.a7@gmail.com`.

Scope boundary:
- **AGPL-3.0 covers application source code only.** It does **not** license canonical Quran text (Tanzil `CC BY 3.0`), Indonesian translation or tafsir (LPMQ / D02), fonts, qari recordings (D03), or creative/visual assets (D07). Those remain governed by their own separate licenses and attributions.

## Consequences and validation

Future forks or hosted modifications of Qur’an Saku's code must share their corresponding source under AGPL-3.0, aligning with the project's open, non-profit mission. Keep the `LICENSE` file verbatim per FSF terms, keep third-party content and private corpora outside source-code licensing claims, and note that making the repository public still requires separate owner authorization (and keeping `.local-corpus/` excluded).
