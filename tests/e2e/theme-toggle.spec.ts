import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
});

test("toggles theme to dark and back", async ({ page }) => {
  const toggle = page.locator('[aria-label="Toggle dark mode"]');

  // Default is light
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  // Switch to dark
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  // Switch back to light
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("theme persists after reload", async ({ page }) => {
  const toggle = page.locator('[aria-label="Toggle dark mode"]');

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");

  await page.reload();

  const reloadedToggle = page.locator('[aria-label="Toggle dark mode"]');
  await expect(reloadedToggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
