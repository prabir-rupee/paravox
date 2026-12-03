import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(process.cwd(), "supabase/migrations/20261203010000_authentication_tables.sql"), "utf8") +
  readFileSync(resolve(process.cwd(), "supabase/migrations/20261203020000_login_rate_limit.sql"), "utf8");

describe("authentication migration", () => {
  it("creates the required authentication tables with server-only RLS", () => {
    expect(migration).toMatch(/create table public\.sessions/i);
    expect(migration).toMatch(/create table public\.login_attempts/i);
    expect(migration).toMatch(/create table public\.security_events/i);
    expect(migration.match(/enable row level security/gi)).toHaveLength(3);
    expect(migration).not.toMatch(/create policy/i);
  });

  it("stores only session token hashes and config fingerprints", () => {
    expect(migration).toMatch(/token_hash text not null unique/i);
    expect(migration).toMatch(/config_fingerprint text not null/i);
    expect(migration).not.toMatch(/password/i);
  });

  it("constrains login steps and security-event detail", () => {
    expect(migration).toMatch(/step in \(1, 2\)/i);
    expect(migration).toMatch(/length\(detail\) <= 2000/i);
    expect(migration).toMatch(/login_attempts_ip_time_idx/i);
    expect(migration).toMatch(/sessions_active_lookup_idx/i);
  });

  it("defines an atomic rolling-window lockout operation", () => {
    expect(migration).toMatch(/reserve_login_attempt/i);
    expect(migration).toMatch(/pg_advisory_xact_lock/i);
    expect(migration).toMatch(/interval '15 minutes'/i);
    expect(migration).toMatch(/failure_count >= 5/i);
    expect(migration).toMatch(/interval '5 minutes'/i);
    expect(migration).toMatch(/interval '30 minutes'/i);
    expect(migration).toMatch(/revoke execute on function/i);
  });
});
