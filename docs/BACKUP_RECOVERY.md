# BACKUP_RECOVERY.md: PARAVOX

Backup and recovery plan. The backup scripts are built in Phases 5 and 11.

> **A backup does not count until it has been verified and a restore has been rehearsed.**

## 1. What to back up

| Data | Method | Frequency (proposed) |
|---|---|---|
| Database: folders, notes, encrypted credentials, settings, metadata, cover references | Encrypted dump | Daily |
| Pictures, videos, covers, owner photo | Copy with manifest | Weekly, per owner settings |
| Drive documents | Copy with manifest | Weekly, per owner settings |
| Source code and migrations | GitHub, plus an occasional offline clone | Every change |
| Secrets and keys | Offline, by the owner | Whenever changed |

With a daily backup you can lose up to about 24 hours of database changes.

**Retention (proposed):** 7 daily, 4 weekly, 6 monthly database copies.

## 2. Storage and keys

- Store backups outside Vercel, Supabase and the Google account holding your documents.
- Encrypt with `age`. The backup job holds only the **public** key; keep the private key offline.
- Keep two offline copies of: `age` private key, `VAULT_ENCRYPTION_KEY` (and old versions), `SETTINGS_ENCRYPTION_KEY`, account recovery codes.
- Never store keys next to the backups.

GitHub Actions secrets: `BACKUP_DATABASE_URL`, `BACKUP_AGE_RECIPIENT`, backup storage credentials, and the values needed to write `backup_logs` and send failure alerts.

## 3. Database backup job

```bash
set -euo pipefail
pg_dump "$BACKUP_DATABASE_URL" --format=custom --no-owner --schema=public --file=db.dump
# restore db.dump into a temporary PostgreSQL service and run checks
age -r "$BACKUP_AGE_RECIPIENT" -o db.dump.age db.dump
sha256sum db.dump.age > db.dump.age.sha256
rm db.dump
```

Then:

1. Upload both files.
2. Download again and compare the checksum.
3. Record size, checksum and `verified_at` in `backup_logs`.
4. Alert on any failed or missing step, without depending on the app database.

The temporary database needs the roles `anon`, `authenticated` and `service_role` created before restoring. Use a `pg_dump` version at least as new as the server.

## 4. Restore the database

Restore into a **new or empty** project. Never overwrite the live database without a fresh backup and the owner's approval.

```bash
sha256sum -c db.dump.age.sha256
age -d -i /path/to/backup-key.txt -o db.dump db.dump.age
pg_restore -l db.dump | grep -v " SCHEMA - public " > restore.list
pg_restore --no-owner --exit-on-error --use-list=restore.list -d "$TARGET_DATABASE_URL" db.dump
rm db.dump
```

The list step keeps the target's existing `public` schema and its permissions.

Afterwards:

- [ ] Recreate extensions, `pg_cron` jobs and Supabase Vault secrets (not in this dump)
- [ ] Apply newer migrations
- [ ] Confirm RLS is on and public roles have no access
- [ ] Delete all rows in `sessions`
- [ ] Update app environment variables and redeploy
- [ ] Reveal a test credential, open a note, browse folders

## 5. Restore media and documents

1. Verify checksums against the manifest.
2. Upload files to Blob or Drive.
3. Update `blob_path` or `drive_file_id` with the new references.
4. Check folders, albums and covers.
5. List any file that is missing or unmatched. Do not delete records automatically.

Public share links and Drive permissions should be reviewed and recreated deliberately.

## 6. Scenarios

| Problem | Action |
|---|---|
| Item deleted by mistake | Restore a backup into a temporary project and copy back only that item |
| Database lost or project deleted | New project, section 4, redeploy |
| Blob store lost | New store, section 5 |
| Drive files deleted | Try Drive Trash first, then section 5 |
| Vercel project lost | Reimport from GitHub, re-enter variables |
| Vault key lost | Stored credentials **cannot be recovered**; reset passwords at each website |
| Backup private key lost | Existing backups are unreadable; create a new key and back up immediately |
| Suspected breach | Follow `SECURITY.md`; choose a backup from before the incident |

## 7. Application settings

Dashboard settings return with the database. Environment variables do not: re-enter them from your offline record. Saved API keys need the same `SETTINGS_ENCRYPTION_KEY`.

## 8. Rehearsal

| When | Test |
|---|---|
| Phase 5 | First full database restore |
| Monthly | Decrypt and restore the latest backup |
| Every 3 months | Restore sample media and documents |
| Before release | Full disaster recovery |

Record each rehearsal: date, backup used, result, time taken, problems.
