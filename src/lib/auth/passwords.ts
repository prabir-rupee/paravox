import "server-only";

import { timingSafeEqual, createHmac } from "node:crypto";
import { getEnvironment } from "@/lib/env";

const STEP_ONE_MAX_AGE_SECONDS = 5 * 60;

function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function checkPassword(step: 1 | 2, candidate: string): boolean {
  const environment = getEnvironment();
  const expected = step === 1 ? environment.FIRST_PASSWORD : environment.SECOND_PASSWORD;
  return constantTimeEqual(candidate, expected);
}

export function createStepOneToken(now = Date.now()): string {
  const environment = getEnvironment();
  const expiresAt = Math.floor(now / 1000) + STEP_ONE_MAX_AGE_SECONDS;
  const payload = `step-one.${expiresAt}`;
  const signature = createHmac("sha256", environment.SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function isValidStepOneToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "step-one") return false;

  const expiresAt = Number(parts[1]);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(now / 1000)) return false;

  const expected = createStepOneToken((expiresAt - STEP_ONE_MAX_AGE_SECONDS) * 1000);
  return constantTimeEqual(token, expected);
}

export { STEP_ONE_MAX_AGE_SECONDS };
