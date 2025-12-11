import { test, expect } from '@playwright/test';

test.describe('Visual Tests - Model Viewer', () => {
  test('should render without errors', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');

    // Take a screenshot of the initial page
    await expect(page).toHaveScreenshot('initial-load.png', {
      fullPage: true,
      animations: 'disabled'
    });

    // Load a model
    await page.click('#loadBtn');
    await page.waitForTimeout(3000);

    // Take a screenshot after model load
    await expect(page).toHaveScreenshot('after-model-load.png', {
      fullPage: true,
      animations: 'disabled'
    });
  });

  test('should show controls properly', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');

    // Verify all control elements are visible
    await expect(page.locator('.sidebar')).toBeVisible();
    await expect(page.locator('#modelUrl')).toBeVisible();
    await expect(page.locator('#loadBtn')).toBeVisible();
    await expect(page.locator('#rotateBtn')).toBeVisible();
    await expect(page.locator('#exportBtn')).toBeVisible();
    await expect(page.locator('#selectedObject')).toBeVisible();
  });
});
