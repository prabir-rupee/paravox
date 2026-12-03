import { expect, test } from "@playwright/test";

test.describe("authentication flow", () => {
  test("does not expose step two or the welcome screen to anonymous users", async ({ page }) => {
    await page.goto("/login/step-two");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { level: 1, name: "PARAVOX" })).toBeVisible();

    await page.goto("/welcome");
    await expect(page).toHaveURL(/\/login/);
  });

  test("shows only the first password field initially", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByLabel("First password")).toBeVisible();
    await expect(page.getByLabel("Second password")).toHaveCount(0);
  });

  test("shows a generic error when the first-step server check rejects", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/auth/step-one**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ error: "The password is incorrect" }),
      });
    });

    await page.goto("/login");
    await page.getByLabel("First password").fill("test-first");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator("p[role='alert']")).toHaveText("The password is incorrect");
  });
});
