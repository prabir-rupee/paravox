# TESTING.md: PARAVOX

How features are proven to work. No tests exist yet; they are added with each phase.

## 1. Rules

- A feature is done only when its tests pass.
- Add tests in the same phase as the feature.
- Every bug fix gets a regression test.
- Never use production data or secrets.
- Never delete or skip a failing test to pass a build.
- Report what was not tested.

## 2. Levels

| Level | Tool | Covers |
|---|---|---|
| Static | TypeScript, ESLint | Types and lint |
| Unit | Vitest | Crypto, auth helpers, validation, thresholds |
| Integration | Vitest with a test database | Services, SQL functions, RLS |
| End-to-end | Playwright | Real user flows |
| Manual | Checklist | Devices, real providers, recovery |

Mock Blob, Drive, AI and email in automated tests. Check the real services manually or in a separate test project.

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## 3. Test cases

### Authentication
- [ ] Correct passwords in order give access
- [ ] Wrong password at either step is refused
- [ ] Step 2 cannot be reached directly
- [ ] Missing variable refuses login
- [ ] Lockout works, including parallel requests
- [ ] Changing each password invalidates the old one and old sessions
- [ ] Every protected route rejects anonymous requests

### Folders
- [ ] Create, rename, move, delete, search
- [ ] Five or more nested levels and breadcrumbs
- [ ] Self and descendant moves rejected, including simultaneous moves
- [ ] Non-empty delete requires a choice
- [ ] Cover upload, selection, replacement and removal keep source pictures
- [ ] Visibility change does not expose items

### Pictures, albums and videos
- [ ] Upload, progress, cancel, error, delete
- [ ] Type, size and budget limits
- [ ] Private URL fails without a session
- [ ] Revoked and expired share links fail
- [ ] Video seeking works

### Documents
- [ ] DOCX, PDF, TXT, MD, HTML, SH, XLSX, PPTX, ZIP, SVG and unknown extension round-trip unchanged
- [ ] HTML, SVG and scripts never execute
- [ ] Rename, move, download, delete
- [ ] Public permission needs confirmation and can be removed
- [ ] Expired Google token shows "Reconnect"

### Credentials and notes
- [ ] No plaintext username or password in the database
- [ ] Tampered ciphertext or wrong key fails
- [ ] Never more than three versions
- [ ] Restore creates a new transition
- [ ] Stale version is rejected
- [ ] Note search and folder organization

### Monitoring, AI and email
- [ ] Missing metrics show "Not available"
- [ ] Storage thresholds at 80, 90 and 95%
- [ ] AI payload contains allow-listed fields only
- [ ] Gemini, Grok and switching
- [ ] AI failure still produces a report
- [ ] Running a report twice sends one email
- [ ] Timezone and date boundaries
- [ ] Alerts respect cooldown

### Backup and security
- [ ] Backup verifies; corrupted file is detected
- [ ] Restore into an empty database
- [ ] Anonymous and public database roles have no access
- [ ] Cron routes reject a missing or wrong secret
- [ ] Headers present; no secrets in the browser bundle or logs
- [ ] Dependency audit reviewed

## 4. Devices

Check login, folders and uploads on:

- [ ] Desktop Chrome, Firefox and Edge
- [ ] Safari (Mac or iPhone)
- [ ] Android phone
- [ ] Tablet
- [ ] Keyboard only, and reduced motion

## 5. Continuous integration

Every push runs typecheck, lint, unit and integration tests, build and audit. End-to-end tests run before merging to the main branch.

## 6. Priorities

Test most thoroughly: authentication, access control, encryption, version history, deletion and restore. A defect there can expose or destroy data.

## 7. Release criteria

- All PRD section 24 criteria verified
- No open security or data-loss defect
- Restore rehearsal passed
- Owner approval

## 8. Result record

Once task T1.10 creates `docs/PROGRESS.md`, add the date, phase, commit, commands, results, devices and known issues there.
