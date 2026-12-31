# F02 Readiness Checklist — D01 Qualified Reviewer & D02 LPMQ Evidence

**Status:** Draft checklist — **ALL gates pending** (no reviewer designated, no LPMQ letter sent, no rights granted).  
**Aligned with:** [ADR 002](../adr/002-f02-sources-and-scope.md), [ADR 004](../adr/004-private-tanzil-dev-corpus.md), [ADR 005](../adr/005-d04-agpl-license.md), [content-policy.md](../governance/content-policy.md), [d01-d02-source-proposal.md](d01-d02-source-proposal.md), and [lpmq-offline-permission-request.md](lpmq-offline-permission-request.md).

> **Rule:** Never invent reviewer names, credentials, institutional replies, approvals, or dates. Leave fields blank until verified documentary evidence exists.

---

## A. Pre-Send Check — LPMQ Permission Letter (`lpmq-offline-permission-request.md`)

Complete before sending externally:

- [x] Replace `[Kota]` and `[Tanggal]`.
- [x] Replace `[Nama penanggung jawab]` (header & signature) and `[Jabatan atau kapasitas dalam proyek]`.
- [x] Replace `[Alamat surel]`.
- [ ] Replace `[Nomor telepon]` **immediately before sending externally** (intentionally kept out of Git history for privacy).
- [x] Owner decides whether to mention the **private local-only Tanzil development copy** (ADR 004, never published) or keep the letter strictly forward-looking. *(Decision: included transparently.)*
- [x] Owner decides whether to link the GitHub repository (`https://github.com/sabbana/quransakuku`) or offer access on request. *(Decision: linked.)*
- [ ] Confirm recipient channel on the official LPMQ / Kemenag portal (e.g., official API registration route at `https://quran-api.lpmqkemenag.id/` and pentashihan route at `https://tashih.lpmqkemenag.id/`).
- [ ] Save a copy of the sent message/submission, date, reference number, and any attachments internally (do not commit personal contact info/private correspondence if sensitive).

---

## B. D01 — Qualified Quran Reviewer Checklist

### 1. Reviewer Identity & Independence (`content-policy.md`)
- [ ] Qualified reviewer identified internally (**cannot be AI**, must be **separate from the package author/developer** for final approval).
- [ ] Name / internal ID: `________________________` *(pending)*
- [ ] Qualification basis (e.g., hafiz/qira’at/ulumul Qur’an/pentashih/institutional affiliation): `________________________` *(pending)*
- [ ] Date designated by owner: `________________________` *(pending)*

### 2. Edition & Source Integrity
- [ ] Confirm comparison reference: **King Fahd Complex official Madinah Hafs mushaf** (matching riwayat Hafs).
- [ ] Confirm pinned machine-readable artifacts (already verified checksum-wise locally under ADR 004):
  - `quran-uthmani-numbered.txt` — Tanzil Uthmani v1.1 (`outType=txt-2`), `1,370,878 B`, SHA-256 `bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8`
  - `quran-data.xml` — Tanzil Quran Metadata v1.0, `77,234 B`, SHA-256 `8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a`
  - `quran-data.js.head` — Tanzil metadata license header, `25,096 B`, SHA-256 `9e9930c592aaa34b5c7a79ff4e99ffdc782263a266090bfe2c49e4ed4bac4ca4`
- [ ] Confirm upstream `CC BY 3.0` attribution and copyright notice are preserved offline and accessible in the reader.
- [ ] Confirm counts & structure: **114 surahs, 6,236 ayat, 30 juz, 604 pages**.

### 3. Representative Text, Basmala & Boundary Spot-Checks
- [ ] **Al-Fatihah `1:1`:** Basmala remains part of ayah 1 (not duplicated above).
- [ ] **At-Tawbah `9:1`:** No Basmala displayed.
- [ ] **Surahs `2..114` (excluding `9`), e.g. `2:1`, `36:1`, `106:1`, `114:1`:** Display-only Basmala line-break separation matches canonical bytes losslessly (`basmala + " " + verse === entry.text`).
- [ ] **Surahs `95:1` and `97:1`:** Confirm Tanzil Uthmani v1.1 upstream shadda-on-Ba (`U+0651`) Basmala rendering is acceptable against the Madinah Hafs reference.
- [ ] **Mid-page juz starts & page transitions:** Spot-check `Juz 2` (`2:142`, page `22`), `Juz 15` (`17:1`, page `282`), `Juz 30` (`78:1`, page `582`), and final page `604` (`112:1–114:6`).
- [ ] **Key verses & signs:** Spot-check `2:255` (Ayat al-Kursi), `21:33` (future F06 POC), `96:1–5`, plus waqf, maddah, dagger alif, and sajdah marks.
- [ ] **Arabic font shaping across self-hosted SIL OFL 1.1 fonts:** Verify diacritics/harakat placement without clipping or overlap in `Amiri`, `Scheherazade New`, and `Noto Naskh Arabic` at `sm`/`md`/`lg`/`xl` sizes on desktop and mobile (`320px`–`390px`).
- [ ] **Derived Arabic search isolation:** Confirm search normalization never mutates displayed canonical Arabic text.

### 4. Indonesian Regulatory / Pentashihan Check (LPMQ)
- [ ] Confirm in writing whether **Tanzil Uthmani v1.1 (Madinah Hafs)** may be distributed in a free Indonesian web PWA + offline pack, and which pentashihan/izin edar route applies.
- [ ] If LPMQ requires **Mushaf Standar Indonesia** instead, **stop and reopen D01 with the project owner** (do not mix Madinah page/juz mappings with Standar Indonesia text).

---

## C. D02 — Written Offline Rights Evidence Tracker

Track **translation** and **tafsir** separately:

| Evidence item | Terjemahan Kemenag Edisi Penyempurnaan 2019 (F02) | Tafsir Ringkas Kemenag (F07) |
|---|---|---|
| Submission date & ref no. | `Pending` | `Pending` |
| Official reply date & ref no. | `Pending` | `Pending` |
| Approved edition / version string | `Pending` | `Pending` |
| Official source file / API export hash | `Pending` | `Pending` |
| Store copy on app server allowed? | `Pending` | `Pending` |
| Lossless repackaging (no text change) allowed? | `Pending` | `Pending` |
| Free client IndexedDB / offline download allowed? | `Pending` | `Pending` |
| Geographic & duration limits | `Pending` | `Pending` |
| Mandatory attribution & version wording | `Pending` | `Pending` |
| Correction / withdrawal channel & BR10 offline rule acknowledged? | `Pending` | `Pending` |
| Excluded from `GNU AGPL-3.0` code license documented? | `Pending` | `Pending` |

---

## D. F02 Gate Sign-Off Table

| Gate | Status | Evidence ref / ADR | Signed off by & date |
|---|---|---|---|
| D01 Qualified reviewer designated | **Pending** | — | — |
| D01 Edition, Basmala & boundary review | **Pending** | — | — |
| D01 LPMQ pentashihan / edition confirmation | **Pending** | — | — |
| D02 Written offline rights — Translation 2019 | **Pending** | — | — |
| D02 Verified translation import + SHA-256 + verse mapping | **Pending** | — | — |
| **F02 Complete (unlocks public F03 import)** | **Blocked** | — | — |

### Contingency Trigger (Do Not Decide Silently)
If LPMQ denies offline redistribution, delays beyond the owner's threshold, or requires **Mushaf Standar Indonesia**, return to the owner with updated options (e.g., evaluating QuranEnc `indonesian_affairs` v1.0.1 provenance under D02, or acquiring Mushaf Standar Indonesia + matching page/juz metadata under D01) and record a new ADR before importing any replacement source.
