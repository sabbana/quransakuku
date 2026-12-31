# System design (proposed)
Next.js PWA + NestJS modular monolith + PostgreSQL + R2 object storage/CDN. Stack is a proposal pending owner approval; prefer static corpus delivery and defer backend modules until needed. No Kubernetes, Redis, queue or microservices by default.
```mermaid
flowchart TD
 P[PWA] --> C[Versioned corpus and manifests]
 P --> A[API]
 P --> R[Object storage CDN]
 A --> D[(PostgreSQL)]
 S[Editorial studio] --> A
 A --> R
 P --> L[(IndexedDB)]
```
Modules: Quran (read-only corpus), catalog (content mapping), media (assets/timing), editorial (review/publication), user (deferred sync). Studio may be protected routes in same app initially. Public read endpoints cacheable; editorial routes authenticated and role-checked. No public write access to storage. Use signed uploads for authorized editors; verify type, size, checksum and license before publication.
## Deployment
Static assets and public manifests via CDN; API and DB only as needed. Separate dev/staging/prod credentials. TLS, migrations, backups and restore drill before launch. Measure storage, egress and generation cost; free tiers not guaranteed. R2 account and limits must be verified. No donation processing until need and governance approved.
## API proposal
GET /v1/corpus/manifest; GET /v1/surahs; GET /v1/surahs/:id/verses; GET /v1/verses/:id/content; GET /v1/content/:id/manifest; GET /v1/recitations; protected POST /v1/editorial/items, /:id/submit, /:id/review, /:id/publish, /:id/withdraw. Validate IDs and ranges; return 404 for unpublished content; ETag/version for public manifests. Review/publish transitions transactional and audited.
