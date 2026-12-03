import { expect, test } from "@playwright/test";

test("renders the PARAVOX placeholder", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "PARAVOX" }),
  ).toBeVisible();
  await expect(page.getByText("Private vault foundation")).toBeVisible();
});
