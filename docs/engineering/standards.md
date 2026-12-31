# Engineering standards
- TypeScript strict; simple modules, explicit interfaces at boundaries, no abstraction without concrete need. Pin dependencies and lockfile; choose supported versions after ADR.
- API: versioned nouns, DTO validation, consistent error code/message/trace ID, pagination where needed; never expose stack traces. Document contracts and examples before integration.
- DB: migrations reviewed, foreign keys/indexes for real queries, UTC timestamps, transactions for publication, no destructive migration without backup/approval.
- Security: least privilege, RBAC editorial, secure cookies/session if used, CSRF protection, rate limits, upload validation, CSP, dependency scanning, secrets via environment/secret store. No credentials or personal notes in logs.
- Logging: structured request ID, module, action, outcome, duration; redact tokens and personal data. Monitor errors, availability and cost; no user tracking by default.
- Tests: unit mapping/cues/validation, integration API/DB/publication, E2E guest/read/watch/learn/offline, accessibility keyboard/RTL/reduced motion, corpus checksum and golden fixtures from approved sources. CI lint/typecheck/test/build; no fabricated passes.
- UX: mobile-first, calm typography, Arabic font verified, RTL isolation, accessible contrast and touch targets, no forced autoplay, error/empty/loading/offline states. Target WCAG 2.2 AA; verify rather than claim compliance.
- Git: small scoped commits, PR includes task ID, rationale, tests, risks and screenshots for UI. No generated media binaries or secrets in Git unless approved.
