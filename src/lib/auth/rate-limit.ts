import "server-only";

import { createHmac } from "node:crypto";
import { getEnvironment } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/db/supabase";

type Reservation = {
  attempt_id: string | null;
  allowed: boolean;
  locked_until: string | null;
};

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function hashIpAddress(ipAddress: string): string {
  return createHmac("sha256", getEnvironment().SESSION_SECRET)
    .update(ipAddress, "utf8")
    .digest("hex");
}

export async function reserveLoginAttempt(
  request: Request,
  step: 1 | 2,
): Promise<Reservation> {
  const { data, error } = await getSupabaseAdmin().rpc("reserve_login_attempt", {
    p_ip_hash: hashIpAddress(getClientIp(request)),
    p_step: step,
  });
  if (error || !Array.isArray(data) || data.length !== 1) {
    throw new Error("Unable to check login rate limit");
  }
  return data[0] as Reservation;
}

export async function completeLoginAttempt(attemptId: string, success: boolean): Promise<void> {
  const { error } = await getSupabaseAdmin().rpc("complete_login_attempt", {
    p_attempt_id: attemptId,
    p_success: success,
  });
  if (error) throw new Error("Unable to record login attempt");
}
