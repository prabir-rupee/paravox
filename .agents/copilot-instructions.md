# Copilot instructions: PARAVOX

PARAVOX is a private, **single-owner** cloud vault for pictures, videos, documents, notes, website credentials and folders. The project is built phase by phase.

## Source documents

`AGENTS.md` is the main rulebook. Also use:

- `docs/PRD.md`: requirements
- `IMPLEMENTATION_PLAN.md` and `TASKS.md`: order of work and current task
- `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`: structure
- `docs/AUTHENTICATION_DESIGN.md`, `docs/SECURITY.md`, `docs/STORAGE_DESIGN.md`, `docs/AI_MONITORING.md`, `docs/TESTING.md`, `docs/BACKUP_RECOVERY.md`: area details

If documents disagree, ask the owner instead of guessing.

## Stack

Next.js 16 App Router, TypeScript strict, Tailwind CSS, Supabase PostgreSQL, Vercel Blob, Google Drive API, Resend, Gemini and Grok.

## Code conventions

- Flow: route or server action → `zod` validation → service → repository or provider.
- Server-only modules import `server-only`.
- No `any` without a comment explaining why.
- Small reusable components; business logic in `src/services/`.
- Handle loading, empty, error and success states.
- Keep dependencies minimal.
- Schema changes are new files in `supabase/migrations/`.
- Use `src/proxy.ts`, not `middleware.ts`.

## Security rules (always apply)

- Never hardcode or provide fallbacks for passwords, keys or tokens.
- Login passwords come only from `FIRST_PASSWORD` and `SECOND_PASSWORD`; never store them in the database.
- Never put secrets in `NEXT_PUBLIC_` variables, client code, logs or commits.
- Call `requireSession()` in every protected route and server action.
- The browser never queries Supabase. Repositories filter by owner.
- Encrypt usernames and passwords with AES-256-GCM, including history.
- Never execute or render uploaded HTML or scripts.
- Private is the default. Public access needs explicit owner confirmation.
- Never send vault content, names, URLs or keys to AI providers.

## Behaviour rules

- Keep exactly three versions of notes and credentials: current and two previous.
- Reject circular folder moves in the database.
- Moving a file changes metadata only.
- Show "Not available" for missing metrics. Never invent numbers.
- No sample data and no buttons that do nothing.
- Large files upload directly to Blob or Drive, not through API routes.

## Testing and completion

Add tests with each feature, then run:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Do not weaken a test or check to make it pass. Do not call a feature complete unless it was run and tested; say what was not verified.

## Ask before

Destructive data or schema changes, production changes, new paid services, significant dependencies, large rewrites or departures from the PRD.
