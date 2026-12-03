# PARAVOX

**A personal private vault.** One website to manage your own pictures, videos, documents, notes and website credentials from any device.

> **Status: planning.** The application is not built yet. This README describes the intended product and setup. Update it as each phase is completed.

## Features (planned)

- Two-step password login controlled by environment variables
- Nested folders with custom cover images, grid and list views
- Pictures, albums and videos
- Documents of many formats stored in Google Drive
- Encrypted credential manager with three-version history
- Notes with three-version history
- Storage monitoring and warnings
- AI system analysis with Gemini or Grok
- Daily and weekly email reports, plus failure alerts
- Encrypted backups and documented recovery

PARAVOX is built for a single owner. It is not a multi-user or public file-sharing service.

## Tech stack

| Area | Technology |
|---|---|
| App | Next.js 16, TypeScript, Tailwind CSS |
| Hosting | Vercel |
| Database | Supabase PostgreSQL |
| Pictures and videos | Vercel Blob (private) |
| Documents | Google Drive API |
| Email | Resend |
| AI | Gemini or Grok |

## Project documents

| File | Purpose |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Requirements |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Architecture and build phases |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents |
| [TASKS.md](TASKS.md) | Task checklist and phase gates |
| `docs/PROGRESS.md` | Current status (created in task T1.10) |
| `docs/DEPLOYMENT.md` | Deployment steps (to be written) |
| `docs/RECOVERY.md` | Backup and restore (to be written) |

## Getting started

The commands below work once Phase 1 has created the project.

### Prerequisites

- Node.js 20.9 or newer and npm
- A private GitHub repository
- Accounts for Vercel, Supabase, Google Cloud and Resend
- A Gemini or Grok API key (optional, for AI analysis)

### Install

```bash
git clone <your-repository-url>
cd <your-repository-folder>
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Configure environment variables

Fill in `.env.local`. Never commit it.

| Variable | Purpose |
|---|---|
| `FIRST_PASSWORD`, `SECOND_PASSWORD` | The two login passwords |
| `SESSION_SECRET` | Signs sessions |
| `VAULT_ENCRYPTION_KEY` | Encrypts credentials |
| `SETTINGS_ENCRYPTION_KEY` | Encrypts API keys saved in the dashboard |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Database access (server only) |
| `SUPABASE_PUBLISHABLE_KEY` | Not used by the current design |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob access |
| `BLOB_STORAGE_LIMIT_BYTES` | Your media storage budget |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Google Drive access |
| `AI_PROVIDER`, `AI_MODEL`, `GEMINI_API_KEY`, `GROK_API_KEY` | AI analysis |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `DAILY_REPORT_EMAIL` | Email |
| `ENABLE_DAILY_REPORT`, `DAILY_REPORT_TIME`, `TIMEZONE` | Report schedule |
| `APP_URL`, `CRON_SECRET` | Scheduled jobs |

Generate each secret and key separately:

```bash
openssl rand -base64 32
```

Use it for `SESSION_SECRET`, `VAULT_ENCRYPTION_KEY`, `SETTINGS_ENCRYPTION_KEY` and `CRON_SECRET`, with a different value for each.

> **Keep an offline copy of your encryption keys.** If `VAULT_ENCRYPTION_KEY` is lost, saved credentials cannot be recovered.

### Set up services

1. **Supabase:** create a project and apply the migrations in `supabase/migrations/`.
2. **Vercel Blob:** create a **private** store and copy its token.
3. **Google Drive:** enable the Drive API, create an OAuth client, use the `drive.file` scope, set the consent screen to "In production", then generate a refresh token.
4. **Resend:** create an API key and verify your sending domain.
5. **Scheduling:** configure the Supabase cron jobs and the external uptime check (Phase 11 and Phase 5 of the plan).

## Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check types |
| `npm run lint` | Lint the code |
| `npm test` | Run unit and integration tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run build` | Create a production build |

## Deployment

1. Import the GitHub repository into Vercel.
2. Add the environment variables under Project Settings → Environment Variables.
3. Apply database migrations to the production database.
4. Deploy.
5. Check login, uploads, scheduled jobs and a test email.

Use separate databases, storage and secrets for development and production.

## Changing a password

1. Update `FIRST_PASSWORD` or `SECOND_PASSWORD` in Vercel (or `.env.local`).
2. Redeploy (or restart the local server).

The old password stops working and existing sessions are signed out. No database or code change is needed.

## Security

- Never commit secrets or share `.env.local`.
- Keep the repository private.
- Use long, different values for both passwords.
- Uploaded files are never executed.
- Private content requires a signed-in session.

## Limits to know

- Free plans have storage, transfer and scheduling limits. Large video collections will likely need a paid plan.
- Free Supabase projects can pause after inactivity.
- CPU, RAM and GPU usage show "Not available" unless an external monitoring service is added.
- PARAVOX can only see Google Drive files it created or was explicitly given.

## Roadmap

- [ ] 1. Foundation
- [ ] 2. Authentication
- [ ] 3. Design system and dashboard
- [ ] 4. Universal folders
- [ ] 5. Backups (first version)
- [ ] 6. Pictures and albums
- [ ] 7. Videos
- [ ] 8. Google Drive documents
- [ ] 9. Password manager
- [ ] 10. Notes
- [ ] 11. Monitoring and full backups
- [ ] 12. AI intelligence
- [ ] 13. Email reports and alerts
- [ ] 14. Hardening and release

## License

Private personal project. All rights reserved.
