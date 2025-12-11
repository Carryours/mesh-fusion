import { test, expect } from '@playwright/test';

test.describe('React Model Viewer', () => {
  test('should display React model viewer with controls', async ({ page }) => {
    // Note: This test assumes React example is compiled and served
    await page.goto('http://localhost:5173/examples/react-example.html');

    await page.waitForLoadState('networkidle');

    // Check if the React app container exists
    await expect(page.locator('body > div')).toBeVisible();

    // Check if viewer component is rendered
    await expect(page.locator('canvas')).toBeVisible();

    // Check for control elements (these would be rendered by React)
    await expect(page.locator('input[type="text"]')).toBeVisible();
  });

  test('should interact with React controls', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/react-example.html');
    await page.waitForLoadState('networkidle');

    // Wait for React to mount
    await page.waitForSelector('input[type="text"]');

    // Test input field
    const input = page.locator('input[type="text"]');
    await input.fill('/models/car.glb');

    // Verify input value
    await expect(input).toHaveValue('/models/car.glb');
  });
});
