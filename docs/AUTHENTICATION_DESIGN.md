# AUTHENTICATION_DESIGN.md: PARAVOX

**Priority: CRITICAL.** Implements PRD section 3.

## 1. Inputs

| Variable | Use |
|---|---|
| `FIRST_PASSWORD` | Step 1 |
| `SECOND_PASSWORD` | Step 2 |
| `SESSION_SECRET` | Signing and keyed hashing |

All are server only. If any is missing or empty, login is refused. Require `SESSION_SECRET` to be at least 32 random bytes. There are no defaults and nothing about the passwords is configurable in the dashboard.

## 2. Flow

```text
Password screen 1 → verify → step cookie (5 min)
Password screen 2 → check step cookie → verify → session
→ Access Granted → "Hello, Prabir" → dashboard
```

| Endpoint | Checks | Success |
|---|---|---|
| `POST /api/auth/step-one` | Origin, rate limit, password 1 | Sets step cookie |
| `POST /api/auth/step-two` | Origin, rate limit, step cookie, password 2 | Creates session, clears step cookie |
| `POST /api/auth/logout` | Session | Revokes session |
| `POST /api/auth/logout-all` | Session | Revokes every session |

Failure responses are generic and do not reveal configuration.

## 3. Password comparison

```ts
const digest = (v: string) => createHmac("sha256", sessionSecret).update(v, "utf8").digest();
const matches = timingSafeEqual(digest(input), digest(expected));
```

Hashing first gives equal lengths. Do not trim or change case. Limit input length.

## 4. Step cookie

- Signed value containing purpose, expiry, random ID and password fingerprint.
- HttpOnly, Secure, SameSite=Strict.
- Valid for 5 minutes and only for step 2. It grants no access.

## 5. Session

| Property | Value |
|---|---|
| Token | 32 random bytes |
| Cookie | `__Host-paravox`, HttpOnly, Secure, SameSite=Strict, Path=/ |
| Database | Only the token hash |
| Absolute lifetime | 12 hours (proposed) |
| Idle timeout | 30 minutes (proposed) |

The `__Host-` prefix requires HTTPS; use a plain name in local development if the browser rejects it.

## 6. Password change behaviour

```text
fingerprint = HMAC(SESSION_SECRET, JSON.stringify([FIRST_PASSWORD, SECOND_PASSWORD]))
```

Each session stores the fingerprint at creation. Every request compares it with the current one. After you change either variable and redeploy or restart, old sessions and old passwords stop working. No database or code change is needed. Changing `SESSION_SECRET` also signs everyone out.

## 7. Validation on every request

`requireSession()`:

1. Read the cookie and hash the token.
2. Find the session.
3. Reject if revoked, expired, idle too long or fingerprint mismatched.
4. Update `last_seen_at` (at most once a minute).

Use it in every protected page, route, server action and file delivery. `src/proxy.ts` is only an early redirect. Public exceptions are login, share links and secret-protected cron or health endpoints.

## 8. Rate limiting and lockout

- 5 failures per IP in 15 minutes locks that IP.
- Repeated lockouts last longer, up to 24 hours.
- A global failure threshold slows all attempts and sends an alert.
- Count attempts atomically so parallel requests cannot bypass the limit.
- Take the IP only from Vercel's trusted request headers; store it as a keyed hash.
- Never record the submitted password.
- If the database is unavailable, refuse login.

**Owner unlock:** delete the relevant `login_attempts` rows in the Supabase dashboard.

## 9. Welcome screen

Shown only with a valid session. The photograph is served by a protected route. Redirect automatically after a short animation; allow skipping and respect reduced-motion.

## 10. Tests

- Wrong first and second passwords
- Calling step 2 without or with an expired step cookie
- Missing environment variables
- Lockout, including parallel attempts
- Expired, idle, revoked and forged sessions
- Password change invalidating sessions
- Anonymous access to every protected route
- Passwords absent from logs, database and browser bundle
