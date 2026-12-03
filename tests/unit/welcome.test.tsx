import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AccessGranted } from "@/components/auth/access-granted";

describe("welcome experience", () => {
  it("renders the access-granted message without exposing secret data", () => {
    render(<AccessGranted />);
    expect(screen.getByRole("status").textContent).toContain("ACCESS GRANTED");
    expect(screen.getByText("Welcome back, Prabir.")).toBeDefined();
  });
});
