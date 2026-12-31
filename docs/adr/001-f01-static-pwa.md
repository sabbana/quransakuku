# ADR 001 — Separate the F01 scaffold from production infrastructure

**Status:** Accepted  
**Date and approver:** 2026-12-31, project owner in the F00 review conversation

## Context

D05 originally grouped scaffold and production decisions. F01 needs an installable Indonesian PWA shell and repeatable checks. The F00 assessment proposed testing those locally before making production infrastructure decisions.

## Options

- Provision the complete proposed stack alongside the scaffold.
- Build and verify the frontend as a static shell. Decide hosting, backend services and budget before the work that needs them.

## Decision

The owner approved the second option and authorized F01. The scaffold uses a Next.js static export, strict TypeScript, pinned npm dependencies and a GitHub Actions verification workflow. Serve the export at the origin root. The scaffold originally used Node.js 24. The owner subsequently specified Node.js 26, with `.nvmrc` pinning the version used for local development and CI.

Production hosting, backend and storage versions, and budget are still open under D05. Repository publication and deployment require separate authorization.

## Consequences and validation

The shell can be built and served locally, and its versioned public files can be cached offline. Validate a clean install, lint, type checking, static build, tests and browser installability and offline recovery. Rebuild or revert the static artifact as a unit so its service worker and assets match.
