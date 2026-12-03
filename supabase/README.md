# Supabase migrations

Migrations in `migrations/` are append-only and must be tested against the
development project before they are applied anywhere else. Never edit an
already-applied migration or run direct production SQL.

PARAVOX uses the server-only Supabase client in `src/lib/db/supabase.ts` with
`SUPABASE_SECRET_KEY`. Supabase Auth and browser-side database access are not
used. Every table migration must enable RLS without adding public policies and
the server layer must enforce owner checks.
