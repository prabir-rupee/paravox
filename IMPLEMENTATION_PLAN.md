# PARAVOX: Implementation Plan

**Based on:** Master PRD v2.0
**Prepared:** 3 December 2026
**Intended builder:** The owner, working with AI coding agents in Antigravity IDE (assumed)

---

## 0. How to use this plan

- Build one phase at a time. Do not start a phase until the previous phase's **Done when** list passes.
- In every phase: inspect the code, plan, implement, test, fix, re-check earlier features, and update `docs/PROGRESS.md` once task T1.10 creates it.
- Run `npm run typecheck && npm run lint && npm test && npm run build` before closing a phase.
- Ask the owner before any destructive change to data or production infrastructure.
- The PRD is the requirement source. Where this plan departs from it, the departure is listed in section 1 or 2.

---

## 1. Platform constraints that change the design

Re-check these against official docs at the start of the phase that depends on them.

| # | Constraint | Effect on PARAVOX | Plan |
|---|---|---|---|
| C1 | Vercel Blob on Hobby includes 1 GB storage, 10 GB transfer, 10,000 simple and 2,000 advanced operations per month. Exceeding a limit blocks Blob access (up to 30 days). [Pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing) | **Largest risk.** A few videos can fill the store. | Enforce a configurable app-side budget that blocks uploads before the limit. Compute usage from database records, not `list()`. Owner decides whether to pay (see D1). |
| C2 | Server uploads through a Vercel Function are limited to about 4.5 MB per request. | Videos and large documents cannot pass through API routes. | Blob client uploads for media. Google Drive resumable upload sessions for documents. |
| C3 | Hobby cron jobs run at most once a day, UTC, anywhere within the scheduled hour. [Cron limits](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) | Editable report time and immediate alerts cannot rely on Vercel Cron. | Supabase `pg_cron` + `pg_net` calls a protected endpoint every 15 minutes. |
| C4 | Supabase Free projects pause after about a week of inactivity. | A paused database stops the app, and `pg_cron` cannot report it. | External uptime check (GitHub Actions or an uptime service) that alerts without using the database. |
| C5 | Supabase is deprecating `anon` / `service_role` keys in early 2027. [API keys](https://supabase.com/docs/guides/getting-started/api-keys) | PRD variable names are about to be outdated. | Use `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` from the start. |
| C6 | Google OAuth apps with external users in "Testing" status get refresh tokens that expire in 7 days. | Documents would stop working weekly. | Set the consent screen to "In production" before generating the token. Use the `drive.file` scope. |
| C7 | Next.js 16 renamed `middleware.ts` to `proxy.ts`. [Docs](https://nextjs.org/docs/messages/middleware-to-proxy) | PRD structure names the old file. | Use `src/proxy.ts`. |

**Consequences of `drive.file`:** PARAVOX sees only files it created or was explicitly given. Files already in Drive will not appear until uploaded through PARAVOX.

---

## 2. Architecture decisions

| ID | Decision | Reason |
|---|---|---|
| A1 | Folders are **logical, stored only in Supabase**. Drive files sit in one app-created `PARAVOX` Drive folder. (Answers PRD 9.6.) | Moving is a metadata update and the two systems cannot drift apart. |
| A2 | Each item table has its own nullable `folder_id` foreign key. No generic `folder_items` table. | Real foreign keys prevent orphans. One folder per item matches a file-explorer model. |
| A3 | A picture has an independent `folder_id` and `album_id` (one album per picture). | Satisfies folders plus albums with no duplicate files. |
| A4 | One **private** Blob store. Public items are served through an app route with a random, revocable share token. | Changing visibility needs no file copy, and revocation is immediate. |
| A5 | No Supabase Auth. The browser never talks to Supabase. All access goes through server code using the secret key. | Matches the two-password model. |
| A6 | RLS is **enabled with no policies** on every table (deny all to public roles). | The secret key bypasses RLS, so authorization must also be enforced in the server layer. RLS is the safety net, not the main check. |
| A7 | Every protected route and server action calls `requireSession()`. `proxy.ts` only redirects early. | Authorization must not depend on one routing layer. |
| A8 | Settings saved in the dashboard override environment defaults (email, report time, AI provider and model). Passwords are environment only. | Satisfies both PRD 13.4/14.1 and section 3. |
| A9 | API keys entered in the dashboard are encrypted with a separate `SETTINGS_ENCRYPTION_KEY`. | Keeps vault data and service keys independent. |
| A10 | The owner photograph is served from a protected route, **not** from `public/`. | Anything in `public/` is visible without login. |
| A11 | The GitHub repository will be private before project completion. It remains public during development by explicit owner approval. | The owner will change visibility before release. |

---

## 3. Stack and repository layout

Next.js 16 (App Router), TypeScript strict, Tailwind CSS, Supabase PostgreSQL, Vercel Blob, Google Drive API, Resend, Gemini and Grok.

Supporting libraries (keep to this unless justified): `zod`, `@supabase/supabase-js`, `@vercel/blob`, `googleapis` or `@googleapis/drive`, `resend`, `vitest`, `playwright`. Use Node's built-in `crypto` for encryption and signing.

```text
src/
  app/
    (auth)/login, welcome
    (vault)/dashboard, folders, notes, pictures, videos,
            passwords, documents, storage, intelligence, settings
    api/auth, uploads, files, drive, cron, health, share
  components/
  lib/
    env.ts  auth/  db/  crypto/  storage/  folders/
    monitoring/  ai/  email/  validation/
  services/        # business logic, one module per domain
  types/
  proxy.ts
supabase/migrations/
scripts/           # backup, restore, key rotation, google token
.github/workflows/ # ci, backup, uptime
tests/             # unit, integration, e2e
docs/              # PROGRESS, DEPLOYMENT, RECOVERY, SECURITY
```

Layering rule: route → validation → service → repository or provider. Components never import server secrets; mark server modules with `server-only`.

Provider interfaces:

```ts
interface StorageProvider {
  createUpload(input: UploadRequest): Promise<UploadTicket>;
  openStream(ref: string, range?: string): Promise<Response>;
  delete(ref: string): Promise<void>;
  getUsage(): Promise<StorageUsage>;   // unknown values are null
}

interface AIProvider {
  testConnection(): Promise<boolean>;
  analyze(summary: MonitoringSummary): Promise<AnalysisResult>;
}
```

---

## 4. Data model

All tables: UUID primary key, `owner_id`, `created_at`, `updated_at` where relevant, RLS enabled.

| Table | Key columns |
|---|---|
| `folders` | name, description, parent_folder_id, cover_media_id, cover_blob_path, visibility |
| `media` | kind (picture/video), blob_path, original_name, mime, size_bytes, folder_id, album_id, visibility, status |
| `albums` | name, description, cover_media_id, folder_id, visibility |
| `documents` | drive_file_id, original_name, extension, mime, size_bytes, folder_id, visibility, status |
| `notes` | title, content, folder_id, version_no |
| `note_versions` | note_id, slot (1 or 2), title, content |
| `passwords` | website_name, website_url, category, username_enc, password_enc, key_version |
| `password_versions` | password_id, slot (1 or 2), username_enc, password_enc, key_version |
| `share_links` | item_type, item_id, token_hash, expires_at, revoked_at |
| `sessions` | token_hash, config_fingerprint, expires_at, revoked_at |
| `login_attempts` | ip_hash, step, success, locked_until |
| `vault_settings` | key, value, encrypted flag |
| `activity_log` | action, item_type, item_id (no content) |
| `monitoring_snapshots` | collected_at, metrics (JSON, null = not available) |
| `ai_analyses` | provider, model, result, usage |
| `daily_reports` | report_date, type, status; **unique (report_date, type)** |
| `email_logs` | report_id, provider_id, status, error |
| `heartbeat` | job_name, last_success_at, last_failure_at, error |
| `backup_logs` | kind, size, checksum, verified_at, status |
| `security_events` | type, ip_hash, detail (sanitised) |

Database rules:

- Folder cycles: a trigger walks the parent chain with a recursive query and rejects the change. Take an advisory lock so two simultaneous moves cannot create a cycle.
- Item `folder_id` uses `ON DELETE RESTRICT`. The service must first move or delete contents.
- `cover_media_id` uses `ON DELETE SET NULL`. Deleting a cover never deletes its source picture.
- Note and credential updates and restores run inside one Postgres function: shift slot 1 to 2, copy current to slot 1, write new. Reject stale `version_no`.
- Index `folder_id`, `parent_folder_id`, `album_id`, `created_at`, and name search columns.

Deleting across providers: mark `status = deleting`, delete the remote file, then delete the row. A scheduled job retries failures, so no record or file is silently orphaned.

---

## 5. Security design

**Login**

1. Step 1 verifies `FIRST_PASSWORD` and sets a signed, HTTP-only cookie valid for 5 minutes.
2. Step 2 requires that cookie and verifies `SECOND_PASSWORD`, then creates the session.
3. Compare HMAC digests of input and expected value with `timingSafeEqual`.
4. A missing or empty variable means login is refused. No fallbacks.

**Sessions**

- Random token in a `__Host-` cookie (HttpOnly, Secure, SameSite=Strict); only its hash is stored.
- Suggested lifetime: 12 hours absolute, 30 minutes idle (configurable).
- `config_fingerprint = HMAC(SESSION_SECRET, JSON.stringify([FIRST_PASSWORD, SECOND_PASSWORD]))`. A mismatch rejects the session, so changing either password logs everyone out. The fingerprint is not a stored password.
- Logout and "log out all sessions" revoke rows.

**Rate limiting:** stored in Postgres (memory does not persist across serverless instances). Suggested: 5 failures per IP in 15 minutes, then increasing lockout, plus a global slowdown. If the database is unreachable, refuse login.

**Credential encryption:** AES-256-GCM, 32-byte `VAULT_ENCRYPTION_KEY`, new 12-byte random IV per value. Bind record ID and field name as additional authenticated data. Store `key_version`. Decrypt only on explicit reveal or copy; never include secrets in list responses.

**Files:** treat all uploads as untrusted. Show HTML and source code as escaped text. Serve SVG and unknown types as attachments. Send `X-Content-Type-Options: nosniff`, a strict Content Security Policy, and `Cache-Control: private, no-store` on private responses. Never execute uploads.

**Other:** Origin check on all state-changing requests, `zod` validation on every input, security headers, `npm audit` in CI, and log redaction for passwords, tokens and file URLs.

> Note: two passwords are two secrets of the same kind, not true two-factor authentication. Adding a passkey or authenticator code later is recommended (see D4).

---

## 6. Phases

The order differs from PRD section 23 in three ways: Blob and encryption foundations come before the features that need them, backups start before real data is stored, and testing happens in every phase.

### Phase 1: Foundation

- [ ] Create Next.js project, strict TypeScript, Tailwind, lint, test tools
- [ ] Private GitHub repo with CI (typecheck, lint, test, build, audit)
- [ ] Connect Vercel and Supabase; set up migrations
- [ ] `lib/env.ts` validates required variables at server start; optional integrations show "Not configured"
- [ ] `.env.example`, `.gitignore`, `docs/PROGRESS.md`
- [ ] **Spike:** private Blob upload, authenticated viewing, and video seeking (range requests) on a Vercel preview
- [ ] **Spike:** Google OAuth token and a resumable browser upload to Drive

**Done when:** a blank app deploys, CI passes, and both spikes work or have a documented alternative.

### Phase 2: Authentication

- [ ] Tables: `sessions`, `login_attempts`, `security_events`
- [ ] Two password screens; second field appears only after step 1
- [ ] Sessions, fingerprint, revocation, rate limiting, `requireSession()`, `proxy.ts`
- [ ] Access Granted animation and "Hello, Prabir" welcome with protected photo; respect reduced-motion

**Done when:** wrong passwords fail; step 2 cannot be reached directly; every protected URL and API rejects anonymous requests; changing either password and redeploying invalidates old sessions; lockout works; no secret appears in the browser bundle.

### Phase 3: Design system and dashboard shell

- [ ] HUD theme tokens: black, neon cyan, electric blue, orange, white, light grey
- [ ] Reusable cards, buttons, dialogs, confirmation, progress, toast, empty state
- [ ] Navigation for all nine sections; date and time in the configured timezone
- [ ] Statistics from real queries; unfinished integrations show "Not configured"
- [ ] Responsive layout and readable contrast

**Done when:** a new deployment shows a clean empty state with no sample data and no non-working buttons (add each action only when its feature exists).

### Phase 4: Universal folders

- [ ] Migration for `folders` with cycle protection
- [ ] Create, rename, describe, move, search, sort, filter
- [ ] Breadcrumbs, path display, grid and list views
- [ ] Delete flow: move contents elsewhere, or delete permanently with explicit confirmation
- [ ] Folder cover upload to Blob (the first real Blob use), remove, restore default
- [ ] Shared "move to folder" picker for later item types
- [ ] Copy for notes and documents, added with those features (media is moved, not duplicated)
- [ ] Settings: default folder view, sorting and display preferences

**Done when:** five-level nesting works; moving a folder into itself or a descendant is rejected, including by direct API call; deletion never happens without confirmation.

### Phase 5: Backups (first version)

- [ ] Scheduled GitHub Actions job: database dump, encrypt, checksum, upload to independent storage
- [ ] Restore script, tested against a scratch database
- [ ] `backup_logs` and failure notification that does not depend on the database
- [ ] Offline copy of encryption keys; write `docs/RECOVERY.md`
- [ ] External uptime check

**Done when:** one backup has been restored successfully into an empty database. Required before storing real data.

### Phase 6: Pictures and albums

- [ ] Client uploads with session-checked tokens, type and size limits, storage budget check
- [ ] Confirm upload server-side and clean up abandoned files
- [ ] Gallery, preview, search, move, delete; album create, rename, describe, cover, delete
- [ ] Select an existing picture as a folder cover
- [ ] Visibility with confirmation and revocable share links
- [ ] Usage totals per album and overall

Deleting an album keeps its pictures unless the owner explicitly chooses otherwise.

**Done when:** private files cannot be opened without a session; changing a folder or album to public exposes no item by itself; revoked links stop working.

### Phase 7: Videos

- [ ] Multipart client upload with progress, cancel and clear errors
- [ ] Playback with seeking, search, move, delete, size and date display
- [ ] Warn before an upload that would cross the storage or transfer budget

**Done when:** a large test video uploads, plays and seeks on desktop, Android and iPhone.

### Phase 8: Google Drive documents

- [ ] Google Cloud project, Drive API, consent screen "In production", `drive.file`
- [ ] Token script; refresh token kept server-side; clear "reconnect" state on `invalid_grant`
- [ ] Multi-file drag-and-drop with progress and cancel, preserving names and extensions
- [ ] Download, rename, move, search, delete, safe previews
- [ ] Explicit public permission with confirmation, and removal of it
- [ ] Account quota display, labelled as shared with other Google services
- [ ] Folder covers and counts include documents

**Done when:** DOCX, PDF, SH, HTML, ZIP and an unknown extension upload and download unchanged; HTML and scripts never run.

### Phase 9: Password manager

- [ ] Encryption module with unit tests (round trip, tampering, wrong key)
- [ ] Add, edit, delete, search, copy, show/hide, category grouping
- [ ] Three-version history and restore
- [ ] Key rotation script
- [ ] Search decrypts usernames only in server memory

**Done when:** the database holds no plaintext username or password; after many edits only one current and two previous versions exist; restore creates a new transition.

### Phase 10: Notes

- [ ] Create, view, edit, delete, search, folder organisation
- [ ] Three-version history and restore, using the same tested pattern as credentials
- [ ] Warn on unsaved changes; reject conflicting saves from two devices

**Done when:** version and restore tests pass and notes appear in folder views and counts.

### Phase 11: Monitoring, scheduling and full backups

- [ ] Collectors for app, database, storage, activity and security metrics
- [ ] CPU, RAM and GPU show **"Not available"** unless an external integration is added
- [ ] `pg_cron` jobs: 15-minute checks, daily heartbeat, cleanup, retries
- [ ] Cron endpoints require `CRON_SECRET`
- [ ] Storage warnings at 80, 90 and 95% (configurable)
- [ ] Media and document backups per owner settings, including folder and cover metadata; checksum verification

**Done when:** dashboard values trace to real data; a deliberately failed job is recorded and detected; a sample media restore works.

### Phase 12: AI intelligence

- [ ] `AIProvider` with Gemini and Grok adapters
- [ ] Settings: provider, model, key, test, enable, manual run, history, usage
- [ ] Build the AI input from an **allow-list of numbers and status codes only**. Never send names, file names, URLs, raw errors, content or keys
- [ ] Mark missing metrics explicitly; app works normally if AI fails

**Done when:** a test inspects the outgoing payload and finds no vault content; both providers work and can be switched.

### Phase 13: Email reports and alerts

- [ ] Resend with a verified sending domain (check current rules for test senders)
- [ ] Editable recipient, time and timezone (defaults 08:00, Asia/Kolkata); test email
- [ ] Daily report with all PRD 14.2 items; optional weekly report
- [ ] Idempotency: claim the unique `(report_date, type)` row before sending
- [ ] Retry failures; send the factual report even if AI is unavailable
- [ ] Immediate alerts with cooldown to avoid spam
- [ ] Database-down alert sent by the external monitor

**Done when:** running the trigger twice sends one email; report history and delivery status are recorded.

### Phase 14: Hardening and release

- [ ] Complete every PRD section 24 criterion
- [ ] End-to-end tests for login, folders, uploads, history, permissions
- [ ] Security review: anonymous access to every route, headers, bundle secret scan, dependency audit
- [ ] Mobile and tablet checks, including uploads
- [ ] Full disaster-recovery rehearsal
- [ ] Finish `README.md`, `DEPLOYMENT.md`, `RECOVERY.md`
- [ ] Production deploy

---

## 7. Environment variables

Set these in Vercel under Project Settings → Environment Variables, and locally in `.env.local`. Redeploy after changes.

```env
# Authentication
FIRST_PASSWORD=
SECOND_PASSWORD=
SESSION_SECRET=

# Encryption (32 random bytes each, base64)
VAULT_ENCRYPTION_KEY=
SETTINGS_ENCRYPTION_KEY=

# Supabase
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

# Vercel Blob
BLOB_READ_WRITE_TOKEN=
BLOB_STORAGE_LIMIT_BYTES=

# Google Drive
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=

# AI
AI_PROVIDER=gemini
AI_MODEL=
GEMINI_API_KEY=
GROK_API_KEY=

# Email and reporting
RESEND_API_KEY=
RESEND_FROM_EMAIL=
DAILY_REPORT_EMAIL=
ENABLE_DAILY_REPORT=true
DAILY_REPORT_TIME=08:00
TIMEZONE=Asia/Kolkata

# Scheduling
APP_URL=
CRON_SECRET=
```

`SUPABASE_PUBLISHABLE_KEY` is unused under decision A5 and can stay empty. Backup credentials and the backup encryption key belong in GitHub Actions secrets, with an offline copy. Use separate Supabase, Blob and key values for development and production.

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Blob limit exceeded, blocking all media | App-side budget, warnings, upload blocking, D1 |
| Encryption key lost: credentials unrecoverable | Two offline copies, recovery rehearsal |
| Backups only in the same accounts as the data | Independent backup destination (D2) |
| Supabase project paused | Scheduled activity plus external monitor; no guarantee on Free |
| Google token revoked | Reconnect state and alert |
| Owner locked out by an attacker's failed attempts | Per-IP limits, short lockouts, documented manual unlock |
| Notes are stored unencrypted at application level | Keep secrets in the password manager, or choose D3 |
| AI coding agent marks UI-only work as complete | Phase gates require tests, not screenshots |

---

## 9. Owner decisions

Defaults let work start without answers.

| ID | Question | Default | Needed before |
|---|---|---|---|
| D1 | How much picture and video data will you store? If over 1 GB, pay for Vercel Pro or change media provider? | Stay on Hobby with a hard budget | Phase 6 |
| D2 | Where should independent backups go? | A separate object-storage account | Phase 5 |
| D3 | Should note content also be encrypted? (Makes search more complex.) | No, as in the PRD | Phase 10 |
| D4 | Add a passkey or authenticator code later? | Not in version 1 | After release |
| D5 | Do you own a domain for sending email? | Assume yes; otherwise check Resend's test-sender limits | Phase 13 |

---

## 10. PRD coverage

| PRD sections | Phase |
|---|---|
| 1–2, 21–22 | 1 |
| 3, 4 | 2 |
| 5, 19 | 3, extended by each feature |
| 6 | 4, with integration in 6–10 |
| 7 | 6 |
| 8 | 7 |
| 9 | 8 |
| 10 | 9 |
| 11 | 10 |
| 12, 16 | 6–8, 11 |
| 13 | 11, 12 |
| 14 | 13 |
| 15 | 2 onward |
| 17 | 5, 11 |
| 18 | Every phase, verified in 14 |
| 20 | Added with each feature |
| 23–25 | All, final check in 14 |
