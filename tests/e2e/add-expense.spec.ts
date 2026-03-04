import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/add");
});

test("adds an expense and shows on dashboard", async ({ page }) => {
  await page.fill("#expense-amount", "42.50");
  await page.fill("#expense-description", "Test lunch");
  await page.selectOption("#expense-category", "Food");
  await page.fill("#expense-date", "2026-03-04");

  await page.click('button[type="submit"]');

  // Should redirect to dashboard
  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Test lunch", { exact: true })).toBeVisible();
});

test("shows validation error for empty amount", async ({ page }) => {
  await page.fill("#expense-description", "No amount");
  await page.click('button[type="submit"]');

  await expect(page.locator('[role="alert"]')).toHaveText(
    "Amount is required and must be greater than zero.",
  );
});

test("shows validation error for empty description", async ({ page }) => {
  await page.fill("#expense-amount", "10");
  await page.click('button[type="submit"]');

  await expect(page.locator('[role="alert"]')).toHaveText(
    "Description is required.",
  );
});

test("total updates after adding expense", async ({ page }) => {
  await page.fill("#expense-amount", "25");
  await page.fill("#expense-description", "Coffee");
  await page.click('button[type="submit"]');

  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Add Expense" }).first().click();
  await page.fill("#expense-amount", "15");
  await page.fill("#expense-description", "Tea");
  await page.click('button[type="submit"]');

  // Total should be 40.00
  await expect(page.getByText("Total:")).toContainText("40.00");
});
