import { test, expect } from "@playwright/test";

test("landing page loads with branding and demo CTA", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("InvoiceFlow").first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Try Live Demo (1-Click)" }).first()
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign In" }).first()).toBeVisible();
});

test("demo login reaches the dashboard and opens the command palette", async ({ page }) => {
  await page.goto("/login");

  await page.locator('input[type="email"]').fill("demo@invoiceflow.dev");
  await page.locator('input[type="password"]').fill("Demo12345!");
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL(/\/[^/]+\/dashboard$/);
  await expect(page.getByText("Total Revenue")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("Pending").first()).toBeVisible();
  await expect(page.getByText("Overdue").first()).toBeVisible();

  await page.keyboard.press("Control+K");
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeHidden();
});