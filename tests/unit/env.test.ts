import { describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { isConfigured, parseEnvironment } from "@/lib/env";

const validEnvironment = {
  FIRST_PASSWORD: "first-password",
  SECOND_PASSWORD: "second-password",
  SESSION_SECRET: "session-secret",
  VAULT_ENCRYPTION_KEY: "vault-key",
  SETTINGS_ENCRYPTION_KEY: "settings-key",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "supabase-secret",
  BLOB_STORAGE_LIMIT_BYTES: "1073741824",
};

describe("server environment validation", () => {
  test("parses required values and applies safe defaults", () => {
    const environment = parseEnvironment(validEnvironment);

    expect(environment.BLOB_STORAGE_LIMIT_BYTES).toBe(1_073_741_824);
    expect(environment.ENABLE_DAILY_REPORT).toBe(true);
    expect(environment.DAILY_REPORT_TIME).toBe("08:00");
    expect(environment.TIMEZONE).toBe("Asia/Kolkata");
    expect(environment.GEMINI_API_KEY).toBeUndefined();
  });

  test("rejects missing required values without exposing their contents", () => {
    expect(() => parseEnvironment({})).toThrow(
      "Invalid server environment configuration:",
    );
    expect(() => parseEnvironment({ ...validEnvironment, SUPABASE_URL: "nope" })).toThrow(
      "SUPABASE_URL",
    );
    expect(() => parseEnvironment({ ...validEnvironment, FIRST_PASSWORD: "" })).toThrow(
      "FIRST_PASSWORD",
    );
  });

  test("rejects invalid report times and storage limits", () => {
    expect(() =>
      parseEnvironment({ ...validEnvironment, DAILY_REPORT_TIME: "25:00" }),
    ).toThrow("DAILY_REPORT_TIME");
    expect(() =>
      parseEnvironment({ ...validEnvironment, BLOB_STORAGE_LIMIT_BYTES: "0" }),
    ).toThrow("BLOB_STORAGE_LIMIT_BYTES");
  });

  test("treats blank optional values as not configured", () => {
    const environment = parseEnvironment({
      ...validEnvironment,
      BLOB_READ_WRITE_TOKEN: " ",
      GEMINI_API_KEY: "",
    });

    expect(isConfigured(environment.BLOB_READ_WRITE_TOKEN)).toBe(false);
    expect(isConfigured(environment.GEMINI_API_KEY)).toBe(false);
  });
});
