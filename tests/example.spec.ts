import { test, expect } from '@playwright/test';

test('basic test - Playwright homepage', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
  
  // Check if the "Get started" link is visible
  await expect(page.locator('text=Get started')).toBeVisible();
});

test('basic navigation test', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  
  // Click on "Get started" and verify navigation
  await page.click('text=Get started');
  await expect(page).toHaveURL(/.*intro/);
});
