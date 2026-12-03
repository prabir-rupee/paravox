import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "@/app/page";

test("renders the PARAVOX placeholder", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "PARAVOX" }),
  ).toBeDefined();
  expect(screen.getByText("Private vault foundation")).toBeDefined();
});
