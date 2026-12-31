# F00 — Project foundation assessment

**Status:** Baseline and D05 split approved by the owner on 2026-12-31  
**Date:** 2026-12-31

## Baseline to approve

The requirements, business rules and governance establish a free, non-profit, open-source PWA with guest access, local private notes, and Indonesian as the first language. Keep the complete verified Quran available through Read in page and verse views. Preserve the current verse across Read, Watch and Learn. Watch is optional, synchronizes to the selected licensed recording and respects reduced motion. Learn presents separately labeled, reviewed references and educational material. Show an unavailable state when Watch or Learn content is unpublished.

Treat sacred text as immutable at runtime. Admit it only through a verified, checksummed release with recorded provenance and rights. Keep translation, tafsir, scientific explanation, reflection and creative media distinguishable. Preserve human approval, reviewer separation, attribution and correction procedures. Keep accounts optional, donations deferred, and content free of ads, paywalls and tracking.

The proposed architecture supports these constraints through versioned public files, a service worker and IndexedDB. A modular API, database and object storage may support editorial workflows and media when those requirements arrive. F01 can test the PWA shell and CI without provisioning those services if the owner approves that scope under D05.

## Gaps and risks

| Area | Finding | Proposed clarification and checkpoint |
|---|---|---|
| F02 import | F02 requires both D01 and D02, while the decision register gates corpus and reference import separately. The PRD requires Indonesian translation for MVP and reviewed tafsir for Learn. | Keep the written F02 gate until the owner confirms whether corpus-only work can be separately accepted. Name the Indonesian reference material required by F02 and the Learn material required by F07. Record offline distribution rights explicitly before packaging. |
| Corpus and reader identity | BR01 defines edition, surah and ayah as identity. The model stores release-scoped verses and permits page segments. It lacks a juz mapping and a rule for bookmarks, notes, last-read and content ranges when corpus versions change. | Before F02/F03, define edition identity and release-specific references, the authority for page and juz mappings, and how references rebind safely or surface a mismatch on update. Cover Basmala, split pages, round-trip switching and derived search normalization with verified fixtures. Keep display text byte-faithful to the approved import contract. |
| Publication and review | D06 is listed before publication, while F06/F07 already require it for review. Those tasks precede F08, which supplies the editorial workflow. F08 lists RBAC without an explicit editor identity or role-assignment decision. | Close D06 before F06/F07. Define private review records and how they are carried into F08. Specify editor authentication and role assignment before F08, with guest access to the public PWA. Confirm the correction intake, withdrawal owner and approval invalidation rules. |
| Audio and Watch | BR08 guards recording-specific timing, while F04 tests basic audio and F06 depends on subtitle and visual cues. The behavior for a qari switch or seek when a matching cue set is unavailable needs a shared contract. | Under D03, define versioned audio and timing inputs, coverage and rights. Before F06, test verse-preserving switches, missing cues/assets, buffering and resume. Use audio/Read fallback where synchronization is unavailable. Keep the proposed 21:33 storyboard private and subject to review of sources, claims, rights and timing. |
| Learn and editorial mapping | P08 lists tafsir, context and educational video. F07 accepts reviewed references and range mapping. BR04 permits multiple ranges per item, including thematic mappings. | Define which Learn formats must be available at beta, how multiple ranges surface in navigation, and when claims require specialist review. Require source labels, qualified review and a clear unavailable state. |
| Offline lifecycle | Corpus activation has an atomic staging rule. Compatibility of shell, corpus and manifests across updates, cleanup of withdrawn media or captions on reconnect, and the effect of eviction on local notes/history need acceptance criteria. | Before F05, define version compatibility, failed update and reconnect behavior, download removal versus library deletion, and persistence limits. Clarify how users see verification date and offline status. Under D10, agree browser/device coverage, storage budgets and measurable performance thresholds. |
| Release scope | Five pilot surahs and the 21:33 POC are proposals. The roadmap has staged public release gates, while MVP acceptance leaves the minimum Watch/Learn coverage and educational video requirement open. F09 already depends on D08. | Under D08, set separate thresholds for full Reader release, approved pilot items and any required Learn formats. Clarify whether the POC stays private. Use D08 before F09, D10 before F10 and D04 plus explicit owner authorization before public beta. |
| Architecture and cost | The proposed production stack has more moving parts than a shell needs. F01 depends on D05, which also covers hosting, versions and budget. The inspected workspace has no Git metadata or application files. | Under D05, confirm the intended Git repository, dependency/runtime versions, CI platform and the authorized F01 footprint. Approve an explicit split if production hosting and cost decisions will be made later, before provisioning or deployment. |

## Pending decisions for owner review

This table captures the decisions as reviewed in F00. The [decision register](../decisions.md) reflects subsequent approvals. Record approved outcomes in dated ADRs with the approver, options, consequences and validation.

| ID | Decision needed | Gate and evidence |
|---|---|---|
| D01 | Approve corpus source, edition, numbering, page mapping and verification authority. Include authoritative juz boundaries and how edition identifiers and corpus releases relate. | F02. Require a source dossier, rights evidence, checksum, edition counts/order, mapping validation and verified samples. |
| D02 | Approve Indonesian translation and tafsir sources, versions, permitted distribution and attribution. Define import scope for each. | F02 under the current roadmap. Require rights evidence for redistribution and offline copies, with reviewed tafsir/context required for F07. |
| D03 | Choose at least two qari recordings, their rights and timing sources. Determine streaming and offline permissions and the formats available for validation. | F04. Require recording-version provenance, rights, verse coverage and timing validation. |
| D04 | Select the code license and contributor terms, and name the private security reporting contact. | Before making the repository public or soliciting contributions. Keep third-party content rights separate from code licensing. F11 requires the license. |
| D05 | Approve the initial stack, versions, repository and CI, plus hosting and budget or a formally approved split between scaffold and deployment. | Before F01. The static PWA shell is a proposal. Provisioning and deployment each require their applicable approvals. |
| D06 | Identify qualified reviewers and specialties, define author/reviewer separation, review and correction procedures, and decide sound policy. | Before F06/F07 under the task gates and before publication. Require version-specific review records and withdraw/review evidence. |
| D07 | Approve AI providers, permitted asset uses and production budget. | Before F06 generation. Require rights and provenance evidence, allowed distribution and cost limits. Keep private notes out of provider inputs. |
| D08 | Select pilot surahs, determine the status of the 21:33 POC, set release thresholds and approve design identity. | Before F09 under the task gates and before MVP release. Require approved pilot coverage, rights and a clear baseline for Read, Watch and Learn. |
| D09 | Determine whether account sync or donations are needed. If revived, decide sync consent/data handling and donation legal and financial governance. | Deferred. Guest use and local storage remain the baseline. |
| D10 | Approve browser/device coverage, measurable performance targets and offline quotas. | Before F10. Specify install/browser fallback, reconnect, eviction and offline acceptance coverage. Use provisional local checks earlier without calling them release thresholds. |

## Proposed implementation sequence

1. **F00 approval.** Owner approves the foundation baseline and records any changes to scope or gates. Approve D05 before F01.
2. **F01 PWA shell and CI.** Create a minimal TypeScript shell with Indonesian guest entry, a manifest, service worker, pinned dependencies and CI for clean install, lint, typecheck, tests and build. Verify install and shell recovery after disconnect on a documented development browser, plus ordinary web access where installation is unavailable. Use neutral shell copy without religious content. Backend services, content imports and public deployment are outside this proposed scaffold.
3. **F02–F05 Reader, audio and offline.** Import only rights-cleared, verified sources after the applicable decisions. Prove corpus integrity and page/verse/juz navigation before adding licensed recitations, then validate atomic offline updates and local library behavior. F04 and F05 both follow F03. Keep one task active at a time.
4. **F06–F08 Watch, Learn and editorial.** Validate the reviewed private Watch proof of concept with recording-specific timing and accessibility controls. Validate licensed Learn references and range mappings in private. Then implement editorial authorization, independent approval, immutable publication, audit and withdrawal. Keep public content behind the publication gate and explicit authorization.
5. **F09–F11 Pilot and public beta.** Apply approved pilot thresholds, verify accessibility, security, backup/restore, operating costs, browser coverage and offline behavior, then obtain explicit approval for public repository or deployment actions as applicable. Include a rollback plan.

## F00 evidence and next step

Reviewed the root operating contract, README and contributor guidance, and all Markdown documents under `docs/`. The workspace contains documentation only and has no `.agents/` directory. `git status --short --branch` reported that the directory is outside a Git repository. There is no application or test runner in this workspace, so application tests were unavailable. No corpus validation, religious review, license verification or deployment was performed.

The owner approved the F00 baseline and D05 split on 2026-12-31. The decision is recorded in [ADR 001](../adr/001-f01-static-pwa.md). See the [progress ledger](progress.md) for F01 status.
