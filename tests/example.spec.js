import { test, expect } from '@playwright/test';

test('has expected title', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page).toHaveTitle(/ai-saas/);
});

test('check UI constraints and layout', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  // Verify body font size is computed to 14px
  const bodyFontSize = await page.evaluate(() => {
    return window.getComputedStyle(document.body).getPropertyValue('font-size');
  });
  expect(bodyFontSize).toBe('14px');

  // Verify dashboard container max-width is 1440px
  const dashboardContainerMaxWidth = await page.evaluate(() => {
    const container = document.querySelector('.dashboard-container');
    if (!container) return null;
    return window.getComputedStyle(container).getPropertyValue('max-width');
  });
  expect(dashboardContainerMaxWidth).toBe('1440px');

  // Verify mobile scaling layout width check (optional, check min-width)
  const dashboardContainerMinWidth = await page.evaluate(() => {
    const container = document.querySelector('.dashboard-container');
    if (!container) return null;
    return window.getComputedStyle(container).getPropertyValue('min-width');
  });
  expect(dashboardContainerMinWidth).toBe('375px');
});
