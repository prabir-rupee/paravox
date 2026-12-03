create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  config_fingerprint text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  constraint sessions_expiry_after_creation check (expires_at > created_at),
  constraint sessions_revoked_after_creation check (revoked_at is null or revoked_at >= created_at)
);

create index sessions_active_lookup_idx
  on public.sessions (token_hash, expires_at)
  where revoked_at is null;

create table public.login_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  step smallint not null,
  success boolean not null,
  attempted_at timestamptz not null default now(),
  locked_until timestamptz,
  constraint login_attempts_step_valid check (step in (1, 2)),
  constraint login_attempts_lock_after_attempt check (
    locked_until is null or locked_until >= attempted_at
  )
);

create index login_attempts_ip_time_idx
  on public.login_attempts (ip_hash, attempted_at desc);

create index login_attempts_active_lock_idx
  on public.login_attempts (ip_hash, locked_until)
  where locked_until is not null;

create table public.security_events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  ip_hash text,
  detail text,
  created_at timestamptz not null default now(),
  constraint security_events_type_not_blank check (length(btrim(type)) > 0),
  constraint security_events_detail_size check (detail is null or length(detail) <= 2000)
);

create index security_events_created_at_idx
  on public.security_events (created_at desc);

create index security_events_type_created_at_idx
  on public.security_events (type, created_at desc);

alter table public.sessions enable row level security;
alter table public.login_attempts enable row level security;
alter table public.security_events enable row level security;
