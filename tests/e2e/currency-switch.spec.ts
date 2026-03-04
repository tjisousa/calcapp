import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
});

test("switches currency and adds expense in USD", async ({ page }) => {
  const selector = page.locator('.nav > .currency-selector [aria-label="Base currency"]');
  await selector.selectOption("USD");

  // Add expense
  await page.getByRole("link", { name: "Add Expense" }).first().click();
  await page.fill("#expense-amount", "50");
  await page.fill("#expense-description", "USD expense");
  await page.click('button[type="submit"]');

  // Verify expense shows on dashboard
  await expect(page.getByText("USD expense", { exact: true })).toBeVisible();
});
