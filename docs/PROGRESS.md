# PARAVOX progress

**Last updated:** 2026-12-03
**Current phase:** 3 — Dashboard
**Status:** In progress

## Completed

- T1.01–T1.06: repository, accounts, Next.js foundation, testing tooling, folder structure, and environment template.
- T1.07: server-only Zod environment validation with optional integration states.
- T1.08: server-only Supabase admin client and append-only migration setup.
- T1.09: GitHub Actions CI for typecheck, lint, unit tests, build, and audit.
- T1.10: this progress record.
- T1.11: private Vercel Blob upload, access denial, authenticated range read, and cleanup spike.
- T1.12: owner-provided Google OAuth client configuration is present locally.
- T1.13: Google Drive resumable upload using a refresh token, chunked transfer,
  metadata verification, and cleanup.
- T1.14: blank app deployed and verified at https://paravox.vercel.app/.
- T2.01: owner configured the two passwords and session secret locally.
- T2.02: authentication tables, constraints, indexes, and server-only RLS migration.
- T2.03: first password screen with server-side constant-time verification.
- T2.04: second password gate protected by a signed, short-lived step-one cookie.
- T2.05: database-backed sessions with hashed tokens, strict cookies, expiry,
  idle timeout, revocation, and logout.
- T2.06: password configuration fingerprint validation and bulk session revocation.
- T2.07: database-backed rolling-window rate limiting, advisory-lock serialization,
  progressive lockout, and fail-closed login checks.
- T2.08: authoritative `requireSession()` guard and early Next.js proxy redirects.
- T2.09: owner welcome photograph received and moved to non-public storage.
- T2.10: protected welcome screen, reduced-motion Access Granted animation, and
  authenticated no-store owner photo route.
- T2.11: authentication unit and cross-browser Playwright coverage.
- T3.01: HUD theme tokens, typography roles, focus treatment, and reduced-motion
  baseline applied to the existing app surfaces.

## Verification

The following checks pass locally:

```text
npm run typecheck
npm run lint
npm test
npm run build
npm run audit
npm run test:e2e
```

The Playwright smoke test passes in Chromium, Firefox, and WebKit. Unit tests
cover the environment validator, server-only Supabase client boundary, and
authentication migration contract. No production data or secrets were used.

## Current phase

- T1.11 is complete. The result and delivery recommendation are documented in `docs/BLOB_SPIKE.md`.
- T1.12 is complete. The OAuth client variables are configured locally; their values are never logged.
- T1.13 is complete. The result and delivery recommendation are documented in `docs/DRIVE_SPIKE.md`.

Phase 2 is complete. T3.01 is complete. The next task is T3.02: shared dashboard
components.
