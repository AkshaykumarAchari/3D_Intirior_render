import { test, expect } from '@playwright/test';

test('Dashboard loads and CanvasViewer swap material workflow succeeds', async ({ page }) => {
  await page.goto('http://localhost:5173');

  // Verify basic UI layout load
  // On desktop resolution, the desktop-only logo will be visible, while mobile is hidden.
  await expect(page.locator('.logo')).toHaveCount(2);

  // Interact with CanvasViewer
  const swapBtn = page.locator('button:has-text("Swap Floors (Hardwood)")');
  await expect(swapBtn).toBeVisible();

  // Click swap
  await swapBtn.click();

  // The button text changes when processing, so we need to select it more generically if it changes structure
  const actionBtn = page.locator('.action-btn');
  // Wait for processing state
  await expect(actionBtn).toContainText('Processing');

  // Progress bar should appear
  const progressBar = page.locator('.progress-bar');
  await expect(progressBar).toBeVisible();

  // Status text should eventually reach Render Complete
  const statusBadge = page.locator('.status-badge');
  await expect(statusBadge).toContainText('Render Complete', { timeout: 10000 });

  // Take a verification screenshot
  await page.screenshot({ path: '/home/jules/verification/screenshot.png' });
});