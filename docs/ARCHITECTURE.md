# ARCHITECTURE.md: PARAVOX

**Source:** Master PRD v2.0 (`PRD.md`)
**Status:** Planned design. Nothing is built yet. Update this file when the implementation differs.

## 1. Purpose and goals

PARAVOX is a private cloud vault for **one owner**: pictures, albums, videos, documents, notes, website credentials and folders, reachable from any device through one URL.

| Goal | Architectural answer |
|---|---|
| Private | Two-step login, server-only data access, private storage |
| Unified | One folder system over three storage locations |
| Safe credentials | Authenticated encryption and version history |
| Observable | Monitoring engine, replaceable AI provider, email reports |
| Recoverable | Independent, encrypted, verified backups |
| Affordable | Managed services, free tiers first, few dependencies |

Not goals: multiple users, public file sharing as a product, running uploaded code.

## 2. System context

```mermaid
flowchart LR
  O["Owner browser"] -->|HTTPS| APP["PARAVOX Next.js app on Vercel"]
  V["Visitor with share link"] -->|one shared picture or video| APP
  APP --> DB[("Supabase PostgreSQL")]
  APP --> BLOB["Vercel Blob private store"]
  APP --> DRIVE["Google Drive API"]
  APP --> AI["Gemini or Grok API"]
  APP --> MAIL["Resend"]
  O -. direct upload .-> BLOB
  O -. resumable upload .-> DRIVE
  CRON["Supabase pg_cron"] -->|protected call| APP
  EXT["GitHub Actions"] -->|uptime check| APP
  EXT -->|database dump| DB
  EXT -->|encrypted copy| BK["Independent backup storage"]
```

## 3. Technology stack

| Concern | Technology |
|---|---|
| Application | Next.js 16 App Router, TypeScript |
| Styling | Tailwind CSS |
| Hosting | Vercel |
| Database | Supabase PostgreSQL with RLS |
| Pictures and videos | Vercel Blob |
| Documents | Google Drive API with OAuth 2.0 |
| AI | Gemini API, Grok API |
| Email | Resend |
| Scheduling | Supabase Cron, Vercel Cron where daily is enough |
| Source and backup jobs | GitHub, GitHub Actions |

## 4. Layers

```mermaid
flowchart TD
  UI["UI: pages and components"] --> ENTRY["Entry: route handlers and server actions"]
  ENTRY --> SVC["Services: business rules"]
  SVC --> REPO["Repositories"]
  SVC --> PROV["Providers"]
  REPO --> DB[("Database")]
  PROV --> EXT["Blob, Drive, AI, Email"]
```

| Layer | Does | Must not |
|---|---|---|
| UI | Display, input, upload progress | Hold secrets or query the database |
| Entry | Check session, Origin and input | Contain business rules |
| Services | Apply rules, coordinate work | Depend on request or UI details |
| Repositories | All database access | Skip the owner filter |
| Providers | Wrap external APIs | Leak provider types upward |

## 5. Code layout

```text
src/
  app/
    (auth)/        login, welcome
    (vault)/       dashboard, folders, notes, pictures, videos,
                   passwords, documents, storage, intelligence, settings
    api/           auth, folders, media, documents, passwords, notes,
                   storage, ai, reports, settings, cron, health
    share/         public share route
  components/      auth, dashboard, folders, notes, pictures, videos,
                   passwords, documents, intelligence, storage, shared
  lib/
    env.ts         auth, db, crypto, storage, folders,
                   monitoring, ai, email, validation
  services/
  types/
  proxy.ts
supabase/migrations/
scripts/           backup, restore, key rotation, Google token
tests/             unit, integration, e2e
.github/workflows/
public/            icons and non-private images only
```

## 6. Components

| Component | Responsibility | Storage |
|---|---|---|
| Auth | Two passwords, sessions, lockout | Database |
| Dashboard | Real counts, status, empty states | Database |
| Folders | Hierarchy, moves, covers, search | Database, Blob for covers |
| Media | Pictures, albums, videos, sharing | Blob and database |
| Documents | Upload, preview, download, permissions | Drive and database |
| Credentials | Encryption, history, restore | Database |
| Notes | Editing, search, history | Database |
| Storage | Usage, quota, warnings | Database and providers |
| Monitoring | Collect, evaluate rules, alert | Database |
| Intelligence | AI explanation of metrics | AI provider |
| Reporting | Daily and weekly email | Resend and database |
| Backup | Dump, encrypt, verify | Independent storage |
| Settings | Preferences and integration keys | Database |

## 7. Folder architecture

- Folders are **application-managed logical records in Supabase**. They are not mirrored in Google Drive. (PRD 9.6)
- Drive files sit in one app-created `PARAVOX` folder.
- Each item has one optional `folder_id`. A picture can also belong to one album.
- Moving changes metadata only; the file is not copied.
- The database rejects self and descendant moves.
- Deleting a non-empty folder requires a choice: move contents or delete permanently.
- A cover is a reference to an existing picture or a separate upload. Removing it never deletes a source picture.
- Folder or album visibility never changes item visibility.
- Credentials can be grouped, but are excluded from copy, download and sharing.

```mermaid
flowchart TD
  F["Folder record in Supabase"] --> M["Pictures and videos: bytes in Blob"]
  F --> D["Documents: bytes in Drive"]
  F --> A["Albums: database"]
  F --> N["Notes: database"]
  F --> P["Credentials: encrypted in database"]
  F --> C["Child folders"]
```

## 8. Provider interfaces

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

Drive-specific actions (rename, public permission, quota) stay in the Drive module. Changing AI provider does not change the monitoring engine.

## 9. Key flows

### Authentication

```mermaid
sequenceDiagram
  participant U as Browser
  participant S as Server
  participant D as Database
  U->>S: Password 1
  S->>D: Check rate limit
  S-->>U: Short-lived step cookie
  U->>S: Password 2 with step cookie
  S->>D: Check rate limit and create session
  S-->>U: Session cookie
  U->>S: Welcome then dashboard
```

Passwords come only from `FIRST_PASSWORD` and `SECOND_PASSWORD`. A fingerprint of both is stored with each session, so changing either one signs out old sessions. `requireSession()` guards every protected operation; `proxy.ts` is only an early redirect.

### Upload

```mermaid
sequenceDiagram
  participant U as Browser
  participant S as Server
  participant P as Blob or Drive
  U->>S: Name, type, size
  S->>S: Check session, limits, budget
  S-->>U: Upload ticket and pending record
  U->>P: Upload file directly
  U->>S: Upload complete
  S->>P: Verify file and size
  S-->>U: Marked ready
```

Abandoned `pending` uploads are removed by a scheduled job.

### Private delivery

Request → session check → provider fetch or short-lived authorization → response with `private, no-store`. Video needs range requests. The final method is chosen after a Phase 1 spike. Public media uses a revocable `/share/<token>` link; public documents use an explicit Drive permission.

### Delete

Confirm → mark `deleting` → delete the file at the provider → delete the record. Failures are retried.

### Edit with history

Check `version_no` → one database function shifts previous versions, saves the new current one and drops the oldest. Restore follows the same path. Total versions: three.

## 10. Data architecture

| Group | Tables |
|---|---|
| Identity and security | `owners`, `sessions`, `login_attempts`, `security_events` |
| Content | `folders`, `albums`, `media`, `documents`, `share_links` |
| Private records | `notes`, `note_versions`, `passwords`, `password_versions` |
| Operations | `vault_settings`, `activity_log`, `monitoring_snapshots`, `request_metrics`, `heartbeat`, `backup_logs` |
| Reporting | `ai_analyses`, `daily_reports`, `email_logs` |

Details are in `DATABASE_SCHEMA.md` and `DATABASE_ARCHITECTURE.md`.

## 11. Security architecture

```mermaid
flowchart TD
  R["Request"] --> H["HTTPS and security headers"]
  H --> A["Session and Origin check"]
  A --> V["Input validation"]
  V --> Z["Owner and permission check"]
  Z --> DATA["Data and files"]
```

- The browser never receives database, storage-wide, AI, email or encryption secrets. Upload tickets are narrow and short-lived.
- RLS is on with no public policies. The server's secret key bypasses it, so code-level checks are essential.
- Credentials use AES-256-GCM with a key separate from `SESSION_SECRET`.
- Uploads are untrusted and never executed.
- Logs exclude passwords, tokens, private URLs and content.

See `SECURITY.md` and `AUTHENTICATION_DESIGN.md`.

## 12. Monitoring, AI and reporting

```mermaid
flowchart LR
  C["Collectors"] --> S["Snapshot"]
  S --> RU["Rules"]
  RU --> AL["Alerts"]
  S --> F["Allow-list filter"]
  F --> AI["AI explanation"]
  AI --> RP["Report"]
  S --> RP
  RP --> E["Resend email"]
```

- Rules decide health and alerts; AI only explains.
- Only numbers and status codes reach AI.
- CPU, RAM and GPU show "Not available" without an external integration.
- A unique report date and type prevents duplicates.
- A database-down alert comes from the external monitor.

## 13. Scheduled work

| Job | Scheduler | Frequency |
|---|---|---|
| Checks, alerts, due reports | `pg_cron` | Every 15 minutes |
| Heartbeat and cleanup | `pg_cron` | Daily |
| Database backup | GitHub Actions | Daily |
| Media and document backup | GitHub Actions | Weekly |
| Uptime and database-down check | GitHub Actions or uptime service | Frequent, independent |

Scheduled endpoints require `CRON_SECRET`, and jobs must be safe to repeat.

## 14. Failure handling

| Failure | Behaviour |
|---|---|
| Database down | Login and vault unavailable; external alert |
| Blob unavailable or limit reached | Media errors or blocked uploads; other sections work |
| Google token invalid | Documents show "Reconnect" |
| AI unavailable | Report sent without AI text |
| Email fails | Logged and retried |
| Partial upload or delete | Status field and retry job |
| Metric unavailable | "Not available" |

## 15. Deployment

| Environment | Use |
|---|---|
| Local | Development with separate keys |
| Preview | Testing, never production data |
| Production | The real vault |

Configuration comes from environment variables, listed in `README.md`. Required values are validated at server start. Migrations are applied before dependent code goes live. Password changes need a redeploy or restart only.

## 16. Changes from the PRD

| PRD suggestion | Design | Reason |
|---|---|---|
| `middleware.ts` | `proxy.ts` | Next.js 16 naming |
| Supabase anon and service-role keys | Publishable and secret keys | Legacy keys are being deprecated |
| `folder_items` table | `folder_id` on each item | Enforceable relationships |
| Vercel Cron for reports | `pg_cron` | Free Vercel cron runs only once a day |
| Owner photo as an image asset | Protected storage | Files in `public/` are open to anyone |

## 17. Constraints and open decisions

- Free Blob storage is small; large video collections need a paid plan or another provider.
- Large files cannot pass through Vercel Functions, hence direct uploads.
- A free Supabase project can pause despite a heartbeat.
- Two passwords are not true two-factor authentication.
- Notes are not encrypted at application level.
- Open: media budget, backup destination, email domain.

## 18. PRD coverage

| PRD sections | Here |
|---|---|
| 1–2 | 1–3 |
| 3–4 | 9, 11 |
| 5, 19, 20 | 6; details in `DESIGN.md` |
| 6 | 7 |
| 7–9, 12 | 6, 8, 9; `STORAGE_DESIGN.md` |
| 10–11 | 9, 11 |
| 13–14, 16 | 12, 13; `AI_MONITORING.md` |
| 15 | 10 |
| 17 | 13; `BACKUP_RECOVERY.md` |
| 18 | 11 |
| 21–22 | 5, 15 |
| 23–25 | `IMPLEMENTATION_PLAN.md`, `TESTING.md`, `AGENTS.md` |
