import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
});

test("shows budget warning and exceeded alerts", async ({ page }) => {
  // Set a budget for Food
  await page.click('a[href="/budget"]');
  const foodInput = page.locator('input[aria-label="Budget for Food"]');
  await foodInput.fill("100");
  await page
    .locator("li")
    .filter({ hasText: "Food" })
    .locator("button", { hasText: "Save" })
    .click();

  // Add expense approaching budget (85 of 100 = 85%)
  await page.click('a[href="/add"]');
  await page.fill("#expense-amount", "85");
  await page.fill("#expense-description", "Groceries");
  await page.selectOption("#expense-category", "Food");
  await page.click('button[type="submit"]');

  // Should see warning on dashboard
  await expect(page.locator("text=Budget warning")).toBeVisible();

  // Add more to exceed budget
  await page.click('a[href="/add"]');
  await page.fill("#expense-amount", "20");
  await page.fill("#expense-description", "Restaurant");
  await page.selectOption("#expense-category", "Food");
  await page.click('button[type="submit"]');

  // Should see exceeded alert
  await expect(page.locator("text=Budget exceeded")).toBeVisible();
});
