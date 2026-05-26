import { test, expect } from '@playwright/test';

test('has expected title', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page).toHaveTitle(/ai-saas/);
});
