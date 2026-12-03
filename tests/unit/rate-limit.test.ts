import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const environment = { SESSION_SECRET: "session-secret" };
vi.mock("@/lib/env", () => ({ getEnvironment: () => environment }));

import { hashIpAddress, getClientIp } from "@/lib/auth/rate-limit";

describe("login rate-limit primitives", () => {
  it("hashes IP addresses without retaining the address", () => {
    const hash = hashIpAddress("203.0.113.10");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("203.0.113.10");
    expect(hash).toBe(hashIpAddress("203.0.113.10"));
  });

  it("uses the first forwarded address and safe fallbacks", () => {
    expect(
      getClientIp(new Request("https://example.test", {
        headers: { "x-forwarded-for": "203.0.113.10, 198.51.100.5" },
      })),
    ).toBe("203.0.113.10");
    expect(getClientIp(new Request("https://example.test"))).toBe("unknown");
  });
});
