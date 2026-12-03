# TASKS.md: PARAVOX task list

Working checklist for `IMPLEMENTATION_PLAN.md`. Follow the rules in `AGENTS.md`.

**Marks:** `[ ]` to do · `[/]` in progress · `[x]` done and tested · `[!]` blocked (add the reason)
**(Owner)** means you must do it yourself; the agent should ask and wait.

**Current phase:** 1 · **Next task:** T1.01

---

## Phase 1: Foundation

- [!] T1.01 (Owner) Create private GitHub repo; add PRD as `docs/PRD.md` (local PRD moved; remote verification/push blocked: GitHub CLI is not authenticated and this workspace is not a Git checkout)
- [x] T1.02 (Owner) Create Vercel and Supabase accounts and projects (owner-confirmed)
- [ ] T1.03 Create Next.js 16 app with strict TypeScript and Tailwind
- [ ] T1.04 Set up lint, Vitest, Playwright and npm scripts
- [ ] T1.05 Create folder structure from the plan
- [ ] T1.06 Add `.env.example` and `.gitignore`
- [ ] T1.07 Build `lib/env.ts` validation
- [ ] T1.08 Set up Supabase client (server only) and migrations
- [ ] T1.09 Add CI: typecheck, lint, test, build, audit
- [ ] T1.10 Create `docs/PROGRESS.md`
- [ ] T1.11 Spike: private Blob upload, viewing and video seeking
- [ ] T1.12 (Owner) Create Google Cloud project and OAuth client
- [ ] T1.13 Spike: resumable browser upload to Drive
- [ ] T1.14 Deploy blank app to Vercel

**Gate:** app deploys, CI passes, both spikes work or have a documented alternative.

## Phase 2: Authentication

- [ ] T2.01 (Owner) Set `FIRST_PASSWORD`, `SECOND_PASSWORD`, `SESSION_SECRET`
- [ ] T2.02 Migration: `sessions`, `login_attempts`, `security_events`
- [ ] T2.03 First password screen and server check
- [ ] T2.04 Second password screen, reachable only after step 1
- [ ] T2.05 Secure session cookie, expiry and logout
- [ ] T2.06 Password fingerprint and session revocation
- [ ] T2.07 Rate limiting and lockout
- [ ] T2.08 `requireSession()` and `src/proxy.ts`
- [ ] T2.09 (Owner) Provide welcome photograph
- [ ] T2.10 Access Granted animation and welcome screen
- [ ] T2.11 Authentication tests

**Gate:** no bypass is possible and changing either password signs out old sessions.

## Phase 3: Dashboard

- [ ] T3.01 HUD theme tokens and typography
- [ ] T3.02 Shared components: card, button, dialog, progress, toast, empty state
- [ ] T3.03 Navigation for the nine sections
- [ ] T3.04 Date, time and system status
- [ ] T3.05 Statistics from real data
- [ ] T3.06 Empty states
- [ ] T3.07 Responsive and reduced-motion checks

**Gate:** clean empty dashboard, no sample data, no dead buttons.

## Phase 4: Universal folders

- [ ] T4.01 Migration: `folders` with cycle protection
- [ ] T4.02 Create, rename and describe
- [ ] T4.03 Nested folders, breadcrumbs and path
- [ ] T4.04 Move folders and reusable folder picker
- [ ] T4.05 Search, sort and filter
- [ ] T4.06 Grid and list views, view preferences
- [ ] T4.07 Safe delete with move-or-delete choice
- [ ] T4.08 Cover upload, remove and restore default
- [ ] T4.09 Folder hierarchy and permission tests

**Gate:** deep nesting works; cycles are rejected even through the API.

## Phase 5: Backups (first version)

- [ ] T5.01 (Owner) Choose independent backup storage
- [ ] T5.02 Encrypted database backup workflow with checksum
- [ ] T5.03 Backup logs and failure notification
- [ ] T5.04 Restore script
- [ ] T5.05 Test restore into an empty database
- [ ] T5.06 (Owner) Store encryption keys offline
- [ ] T5.07 External uptime check
- [ ] T5.08 Write `docs/RECOVERY.md`

**Gate:** one successful restore. Do not store real data before this.

## Phase 6: Pictures and albums

- [ ] T6.01 (Owner) Decide media storage budget or paid plan
- [ ] T6.02 Migration: `media`, `albums`, `share_links`
- [ ] T6.03 Authorized client upload with type, size and budget checks
- [ ] T6.04 Gallery, preview, search and file details
- [ ] T6.05 Move and delete, with orphan cleanup
- [ ] T6.06 Album create, edit, cover and delete
- [ ] T6.07 Existing picture as folder cover
- [ ] T6.08 Visibility and revocable share links
- [ ] T6.09 Storage totals per album and overall
- [ ] T6.10 Access control tests

**Gate:** private pictures cannot be opened without a session.

## Phase 7: Videos

- [ ] T7.01 Multipart upload with progress and cancel
- [ ] T7.02 Playback with seeking
- [ ] T7.03 List, search, move and delete
- [ ] T7.04 Budget and transfer warnings
- [ ] T7.05 Test on desktop, Android and iPhone

**Gate:** a large video uploads, plays and seeks on all targets.

## Phase 8: Google Drive documents

- [ ] T8.01 (Owner) Enable Drive API; set consent screen to "In production"
- [ ] T8.02 (Owner) Generate refresh token with `drive.file`
- [ ] T8.03 Migration: `documents`
- [ ] T8.04 Multi-file drag-and-drop upload with progress and cancel
- [ ] T8.05 Download, rename, move, copy, search and delete
- [ ] T8.06 Safe previews with download fallback
- [ ] T8.07 Explicit public permission and removal
- [ ] T8.08 Quota display and reconnect state
- [ ] T8.09 Multiple-format and script safety tests

**Gate:** all test formats round-trip unchanged; nothing executes.

## Phase 9: Password manager

- [ ] T9.01 (Owner) Set `VAULT_ENCRYPTION_KEY`
- [ ] T9.02 AES-256-GCM module and tests
- [ ] T9.03 Migration: `passwords`, `password_versions`
- [ ] T9.04 Add, edit, delete, search and categories
- [ ] T9.05 Copy and show/hide
- [ ] T9.06 Three-version history and restore
- [ ] T9.07 Key rotation script

**Gate:** no plaintext in the database; never more than three versions.

## Phase 10: Notes

- [ ] T10.01 Migration: `notes`, `note_versions`
- [ ] T10.02 Create, view, edit, delete and search
- [ ] T10.03 Folder organization and copy
- [ ] T10.04 Three-version history and restore
- [ ] T10.05 Unsaved and conflicting edit protection

**Gate:** history and restore tests pass.

## Phase 11: Monitoring and full backups

- [ ] T11.01 (Owner) Set `CRON_SECRET` and `APP_URL`
- [ ] T11.02 Metric collectors and snapshots
- [ ] T11.03 Scheduled jobs and daily heartbeat
- [ ] T11.04 Storage warnings with editable thresholds
- [ ] T11.05 Media and document backups with folder metadata
- [ ] T11.06 Verify a media restore

**Gate:** real metrics only; a forced job failure is detected.

## Phase 12: AI intelligence

- [ ] T12.01 (Owner) Provide Gemini and Grok API keys
- [ ] T12.02 Provider interface and both adapters
- [ ] T12.03 Allow-listed, content-free monitoring summary
- [ ] T12.04 AI settings, key encryption and connection test
- [ ] T12.05 Manual analysis and history
- [ ] T12.06 Payload privacy test

**Gate:** both providers work; no vault content leaves the app.

## Phase 13: Email reports and alerts

- [ ] T13.01 (Owner) Set up Resend and sending domain
- [ ] T13.02 Email settings and test email
- [ ] T13.03 Daily report template and schedule
- [ ] T13.04 Duplicate prevention and retries
- [ ] T13.05 Immediate alerts with cooldown
- [ ] T13.06 Weekly report
- [ ] T13.07 Report history and delivery tracking

**Gate:** one report per period, with delivery recorded.

## Phase 14: Hardening and release

- [ ] T14.01 Check every PRD acceptance criterion
- [ ] T14.02 Complete end-to-end tests
- [ ] T14.03 Security and dependency review
- [ ] T14.04 Mobile and tablet testing
- [ ] T14.05 Disaster-recovery rehearsal
- [ ] T14.06 Finish README, deployment and recovery docs
- [ ] T14.07 (Owner) Approve production release
- [ ] T14.08 Deploy and verify production

**Gate:** all acceptance criteria met.

---

## Blocked

None.

## Found during work

Add new bugs and tasks here with the date. Do not silently expand the current task.
