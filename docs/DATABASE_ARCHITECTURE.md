# DATABASE_ARCHITECTURE.md: PARAVOX

How the database is used. Table and column definitions are in `DATABASE_SCHEMA.md` and are not repeated here.

## 1. Role of the database

Supabase PostgreSQL is the **source of truth** for structure and metadata.

| Stored in the database | Stored elsewhere |
|---|---|
| Folders, album and file metadata | Picture and video bytes (Blob) |
| Note content and history | Document bytes (Drive) |
| Encrypted credentials and history | Encryption keys (environment, offline copy) |
| Settings, sessions, logs, reports | Login passwords (environment only) |

## 2. Access model

```text
Browser → Next.js server → repository → Supabase (secret key)
```

- The browser has no database connection or key.
- RLS is enabled with no policies; public roles are also revoked.
- The secret key bypasses RLS, so repositories always filter by `owner_id`.
- One repository module per domain. Services do not build queries.
- Queries are parameterized. Never concatenate input into SQL or filter strings.

## 3. Domains

| Domain | Tables |
|---|---|
| Identity and security | `owners`, `sessions`, `login_attempts`, `security_events` |
| Content | `folders`, `media`, `albums`, `documents`, `share_links` |
| Private records | `notes`, `note_versions`, `passwords`, `password_versions` |
| Operations | `vault_settings`, `activity_log`, `monitoring_snapshots`, `request_metrics`, `heartbeat`, `backup_logs` |
| Reporting | `ai_analyses`, `daily_reports`, `email_logs` |

## 4. Consistency

| Situation | Mechanism |
|---|---|
| Note or credential update and restore | Single database function with row lock |
| Two devices saving the same record | `version_no` check; reject the stale save |
| Concurrent folder moves | Advisory lock and cycle trigger |
| Duplicate daily report | Unique `(report_date, type)` |
| Database and file provider | `pending` → `ready` → `deleting` states with a retry job |

A database transaction cannot include Blob or Drive. The status column makes partial failures visible and repairable.

**Folder deletion:** the service handles contents and children first (deepest first). `ON DELETE RESTRICT` prevents accidental orphaning.

## 5. Query patterns

- **Folder tree and breadcrumbs:** recursive queries.
- **Lists:** cursor pagination on `(created_at, id)`; default page size 50.
- **Counts and sizes:** aggregate queries on `ready` rows.
- **Search:** case-insensitive match on names and titles first. Add `pg_trgm` or full-text indexes only when measured as necessary.
- **Credential search:** website name and URL in the database; usernames only after decryption in server memory.
- **Daily activity:** from `activity_log`, grouped by the configured timezone.

## 6. Scheduled database work

`pg_cron` runs the schedule and `pg_net` calls protected app endpoints. Keep the endpoint secret in Supabase Vault, not in a migration file.

## 7. Retention (proposed, owner may change)

| Data | Keep |
|---|---|
| `request_metrics` | 30 days |
| `login_attempts` | 30 days |
| `monitoring_snapshots` | 90 days |
| `activity_log`, `security_events` | 1 year |
| `email_logs`, `daily_reports`, `ai_analyses` | 1 year |
| Expired sessions | 7 days |

A daily cleanup job enforces this and protects the free database size limit.

## 8. Migrations

1. One change per new file in `supabase/migrations/`.
2. Test on a development database first.
3. Back up before applying to production.
4. Never edit an applied migration.
5. Ask the owner before destructive changes.
6. Apply the access-control statements to every new table and function.

## 9. Backup and restore

- Encrypted scheduled dump, stored outside Supabase.
- Verify the checksum and rehearse restores into an empty database.
- After a restore: apply any newer migrations, revoke all sessions, check folder relationships and reconcile file references against Blob and Drive.
