import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  // Add an expense first
  await page.goto("/add");
  await page.fill("#expense-amount", "30");
  await page.fill("#expense-description", "Original expense");
  await page.click('button[type="submit"]');
  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();
});

test("edits an expense", async ({ page }) => {
  await page.getByRole("link", { name: "Edit" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Edit Expense" }),
  ).toBeVisible();

  await page.fill("#expense-amount", "50");
  await page.fill("#expense-description", "Updated expense");
  await page.click('button[type="submit"]');

  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Updated expense", { exact: true }),
  ).toBeVisible();
});

test("preserves fields when editing", async ({ page }) => {
  await page.getByRole("link", { name: "Edit" }).first().click();

  await expect(page.locator("#expense-amount")).toHaveValue("30");
  await expect(page.locator("#expense-description")).toHaveValue(
    "Original expense",
  );
});
