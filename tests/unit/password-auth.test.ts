import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const environment = {
  FIRST_PASSWORD: "first-secret",
  SECOND_PASSWORD: "second-secret",
  SESSION_SECRET: "session-secret",
  VAULT_ENCRYPTION_KEY: "vault-key",
  SETTINGS_ENCRYPTION_KEY: "settings-key",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "supabase-secret",
  BLOB_STORAGE_LIMIT_BYTES: 1024,
  AI_PROVIDER: "gemini" as const,
  ENABLE_DAILY_REPORT: true,
  DAILY_REPORT_TIME: "08:00",
  TIMEZONE: "Asia/Kolkata",
};

vi.mock("@/lib/env", () => ({
  getEnvironment: () => environment,
}));

import {
  checkPassword,
  createStepOneToken,
  isValidStepOneToken,
} from "@/lib/auth/passwords";

describe("password authentication", () => {
  beforeEach(() => vi.clearAllMocks());

  it("checks each configured password without accepting the other step", () => {
    expect(checkPassword(1, "first-secret")).toBe(true);
    expect(checkPassword(1, "second-secret")).toBe(false);
    expect(checkPassword(2, "second-secret")).toBe(true);
    expect(checkPassword(2, "first-secret")).toBe(false);
    expect(checkPassword(1, "")).toBe(false);
  });

  it("signs a short-lived step-one token and rejects tampering or expiry", () => {
    const now = Date.parse("2026-12-03T12:00:00.000Z");
    const token = createStepOneToken(now);

    expect(isValidStepOneToken(token, now)).toBe(true);
    expect(isValidStepOneToken(token, now + 5 * 60 * 1000 + 1)).toBe(false);
    expect(isValidStepOneToken(`${token}tampered`, now)).toBe(false);
    expect(isValidStepOneToken(undefined, now)).toBe(false);
  });
});
