# SECURITY.md: PARAVOX

Security rules for a private single-owner vault. Login detail is in `AUTHENTICATION_DESIGN.md`.

## 1. What is protected

Credentials, notes, pictures, videos, documents, API keys, encryption keys and backups.

## 2. Main threats

| Threat | Defence |
|---|---|
| Password guessing | Rate limits, lockouts, long passwords |
| Stolen session | HttpOnly cookies, short lifetime, revocation |
| Direct API calls | `requireSession()` everywhere |
| Cross-site scripting | Escaped output, strict CSP, no execution of uploads |
| Cross-site requests | SameSite=Strict and Origin check |
| Injection | `zod` validation, parameterized queries |
| Leaked private files | Private storage, authorized delivery |
| Database leak | Encrypted credentials; keys kept separately |
| Secret leak | Server-only variables, secret scanning, log redaction |
| Vulnerable packages | Lockfile and dependency audit |
| Data loss | Verified independent backups |

## 3. Encryption

- AES-256-GCM, 32-byte keys, new 12-byte random IV for every value.
- Authenticated data binds a value to its record and field.
- `VAULT_ENCRYPTION_KEY` for credentials; `SETTINGS_ENCRYPTION_KEY` for saved API keys; a separate key for backups.
- `key_version` supports rotation.

**Rotating the vault key:** back up, provide old and new keys to the rotation script, re-encrypt current and history rows, verify decryption, then retire the old key. Keep it while any backup still depends on it.

**A lost key cannot be recovered.** Keep two offline copies.

## 4. Response headers

| Header | Value |
|---|---|
| `Content-Security-Policy` | Default `'self'`, nonce-based scripts, `object-src 'none'`, `frame-ancestors 'none'`; allow only required storage hosts |
| `Strict-Transport-Security` | Enabled in production |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `no-referrer` |
| `Permissions-Policy` | Disable unused features |
| `Cache-Control` | `private, no-store` on private responses |

## 5. File safety

- Validate size and declared type; do not trust the extension alone.
- Storage paths use random IDs, never user file names.
- HTML and code are shown as plain text. SVG and unknown types download as attachments.
- Never run uploaded files on the server.
- PARAVOX does not scan for malware. Open downloaded files with care.

## 6. Never log

Passwords, tokens, cookies, keys, share tokens, signed or private file URLs, note content or decrypted credentials.

## 7. Account hygiene (owner)

- Turn on two-factor authentication for GitHub, Vercel, Supabase, Google, Resend and AI accounts. Anyone controlling these can reach your vault.
- Use different long values for both login passwords and every secret.
- Keep the repository private.
- Never paste real secrets into AI coding tools.

## 8. If something goes wrong

1. Change both login passwords and `SESSION_SECRET`, then redeploy.
2. Rotate any exposed key: Supabase, Blob, Google, Resend, AI, cron.
3. Revoke share links and public Drive permissions.
4. Review `security_events` and provider access logs.
5. If vault keys or the database were exposed, change the saved website passwords at those websites.
6. Restore from backup if data was changed.

## 9. Before release

- [ ] Anonymous access test on every route
- [ ] Secret scan of repository and browser bundle
- [ ] Headers verified
- [ ] Dependency audit reviewed
- [ ] Database role access tested
- [ ] Restore rehearsed

## 10. Accepted limitations

- Two passwords are not true two-factor authentication.
- The server can decrypt credentials, so this is not zero-knowledge encryption.
- Notes and file contents are not encrypted by the application itself.
