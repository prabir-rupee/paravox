import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(() => ({ from: vi.fn() })),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient }));

import { getSupabaseAdmin } from "@/lib/db/supabase";

describe("server Supabase client", () => {
  beforeEach(() => {
    vi.resetModules();
    createClient.mockClear();
    process.env.FIRST_PASSWORD = "first-password";
    process.env.SECOND_PASSWORD = "second-password";
    process.env.SESSION_SECRET = "session-secret";
    process.env.VAULT_ENCRYPTION_KEY = "vault-key";
    process.env.SETTINGS_ENCRYPTION_KEY = "settings-key";
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "supabase-secret";
    process.env.BLOB_STORAGE_LIMIT_BYTES = "1073741824";
  });

  test("uses the server secret without enabling a client session", () => {
    const client = getSupabaseAdmin();

    expect(client).toBeDefined();
    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "supabase-secret",
      {
        auth: {
          autoRefreshToken: false,
          detectSessionInUrl: false,
          persistSession: false,
        },
      },
    );
  });
});
