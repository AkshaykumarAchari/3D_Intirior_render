import { test, expect } from '@playwright/test';

test('has expected title', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page).toHaveTitle(/ai-saas/);
});

test('can click swap materials and see progress', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  // Wait for models to load and button to be ready
  const swapBtn = page.locator('button:has-text("Swap Floors (Hardwood)")');
  await expect(swapBtn).not.toBeDisabled({ timeout: 10000 });

  await swapBtn.click();

  // We should see a loading state inside the button
  await expect(page.locator('button:has-text("Processing")')).toBeVisible();

  // Eventually it should complete and show Render Complete status
  await expect(page.locator('.status-badge')).toContainText('Render Complete', { timeout: 10000 });
});
