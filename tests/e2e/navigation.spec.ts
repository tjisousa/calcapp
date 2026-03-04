import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("navigates to all routes", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Add Expense" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Add Expense" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Budget" }).click();
  await expect(
    page.getByRole("heading", { name: "Budget Settings" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Charts" }).click();
  await expect(
    page.getByRole("heading", { name: "Spending Charts" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Categories" }).click();
  await expect(
    page.getByRole("heading", { name: "Manage Categories" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();
});

test("nav links highlight active route", async ({ page }) => {
  // Dashboard link should be active
  const dashboardLink = page.locator("nav a").filter({ hasText: "Dashboard" });
  await expect(dashboardLink).toHaveClass(/active/);

  // Navigate to budget
  await page.getByRole("link", { name: "Budget" }).click();
  const budgetLink = page.locator("nav a").filter({ hasText: "Budget" });
  await expect(budgetLink).toHaveClass(/active/);
});

test("back navigation works", async ({ page }) => {
  await page.getByRole("link", { name: "Add Expense" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Add Expense" }),
  ).toBeVisible();

  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Expenses", exact: true }),
  ).toBeVisible();
});
