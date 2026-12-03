# STORAGE_DESIGN.md: PARAVOX

## 1. Where things live

| Content | Provider |
|---|---|
| Pictures, videos, folder cover uploads, owner photo | Vercel Blob (private store) |
| Documents and general files | Google Drive |
| Notes, encrypted credentials, all metadata | Supabase |
| Backups | Independent storage outside these providers |

Images uploaded in Documents go to Drive; images uploaded in Pictures go to Blob.

## 2. Naming

```text
pictures/<uuid>
videos/<uuid>
covers/<uuid>
owner/<uuid>
```

Original names stay in the database. Drive files sit in one app-created `PARAVOX` folder and keep their names. PARAVOX folders are logical only.

## 3. Upload

1. Request: name, type, size.
2. Server checks session, size limit and budget.
3. Create a `pending` row.
4. Browser uploads directly (Blob client upload or Drive resumable session).
5. Server verifies the stored file and size, then marks `ready`.
6. Cancelled or abandoned uploads are cleaned up.

Support multiple files, drag and drop, progress, cancel and clear errors. The server decides the storage path and allowed size.

## 4. Delivery

| Case | Method |
|---|---|
| Private media | Session-checked route or short-lived authorized access |
| Video | Must support range requests |
| Private document | Session-checked download from Drive |
| Public media | Revocable `/share/<token>` link |
| Public document | Explicit Drive permission, removable |

The exact private delivery method is chosen after the Phase 1 spike, considering function and transfer limits.

## 5. Delete, move and covers

- Delete: confirm → `deleting` → remove file → remove row; retry on failure.
- Move: update `folder_id` only.
- A cover that references an existing picture never deletes it.
- A separately uploaded cover is deleted when replaced or removed.

## 6. Blob budget

Hobby includes about 1 GB storage and 10 GB transfer per month plus operation limits; verify at [Vercel Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing).

```text
used = ready media + pending uploads + cover uploads
```

Block an upload if `used + new size > BLOB_STORAGE_LIMIT_BYTES`. Avoid unnecessary `list()` calls. This figure is an application estimate; provider usage is shown separately or as "Not available".

## 7. Google Drive

- Scope: `drive.file`, so only app-created or explicitly granted files are visible.
- Consent screen "In production" to avoid weekly token expiry.
- Quota from the Drive `about` endpoint, labelled as shared with other Google services.
- On `invalid_grant`, show "Reconnect" and alert.
- Files changed or deleted directly in Drive are flagged by a reconciliation job, not silently removed.

## 8. Storage display

| Item | Source label |
|---|---|
| Used by PARAVOX (by type and album) | Application estimate |
| Drive quota and usage | Provider actual |
| Blob allowance | Configured plan limit |

Warnings at **80%** (warning), **90%** (high) and **95%** (critical), editable in settings. Never invent a capacity.

## 9. Media backups

The owner selects what to back up. Include a manifest of file IDs, names, sizes, checksums, folders, albums and cover references. Restores create new provider IDs, so the restore script updates the database references. Backup downloads also consume Blob transfer.
