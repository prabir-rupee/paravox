import "server-only";

import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getEnvironment } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/db/supabase";

export const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
export const SESSION_IDLE_SECONDS = 30 * 60;

export type SessionRecord = {
  id: string;
  config_fingerprint: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  revoked_at: string | null;
};

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function createConfigFingerprint(): string {
  const environment = getEnvironment();
  return createHmac("sha256", environment.SESSION_SECRET)
    .update(JSON.stringify([environment.FIRST_PASSWORD, environment.SECOND_PASSWORD]))
    .digest("hex");
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export function isSessionUsable(
  session: Pick<SessionRecord, "config_fingerprint" | "last_seen_at" | "expires_at" | "revoked_at">,
  now: Date,
  currentFingerprint = createConfigFingerprint(),
): boolean {
  if (session.revoked_at) return false;
  const currentTime = now.getTime();
  const expiresAt = Date.parse(session.expires_at);
  const lastSeenAt = Date.parse(session.last_seen_at);
  if (expiresAt <= currentTime || lastSeenAt + SESSION_IDLE_SECONDS * 1000 <= currentTime) return false;
  return safeEqual(session.config_fingerprint, currentFingerprint);
}

export async function createSession(now = new Date()): Promise<string> {
  const token = createSessionToken();
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();
  const { error } = await getSupabaseAdmin().from("sessions").insert({
    token_hash: hashSessionToken(token),
    config_fingerprint: createConfigFingerprint(),
    created_at: createdAt,
    last_seen_at: createdAt,
    expires_at: expiresAt,
  });

  if (error) throw new Error("Unable to create session");
  return token;
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function findValidSession(token: string, now = new Date()): Promise<SessionRecord | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("sessions")
    .select("id, config_fingerprint, created_at, last_seen_at, expires_at, revoked_at")
    .eq("token_hash", hashSessionToken(token))
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !data) return null;
  const session = data as SessionRecord;
  if (!isSessionUsable(session, now)) return null;

  await getSupabaseAdmin()
    .from("sessions")
    .update({ last_seen_at: now.toISOString() })
    .eq("id", session.id)
    .is("revoked_at", null);
  return session;
}

export async function revokeSession(token: string): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("sessions")
    .update({ revoked_at: new Date().toISOString() })
    .eq("token_hash", hashSessionToken(token))
    .is("revoked_at", null);
  if (error) throw new Error("Unable to revoke session");
}

export async function revokeAllSessions(): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("sessions")
    .update({ revoked_at: new Date().toISOString() })
    .is("revoked_at", null);
  if (error) throw new Error("Unable to revoke sessions");
}
