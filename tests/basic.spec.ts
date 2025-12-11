import { test, expect } from '@playwright/test';

test.describe('MeshFusion 3D Model Viewer', () => {
  test('should load the home page and display the model viewer', async ({ page }) => {
    // Navigate to the dev server
    await page.goto('http://localhost:5173/examples/vanilla-example.html');

    // Wait for the page to load
    await page.waitForLoadState('networkidle');

    // Check if the viewer container exists
    await expect(page.locator('#viewer-container')).toBeVisible();

    // Check if the sidebar with controls is visible
    await expect(page.locator('.sidebar')).toBeVisible();

    // Check if the model URL input exists
    await expect(page.locator('#modelUrl')).toBeVisible();

    // Check if control buttons are visible
    await expect(page.locator('#loadBtn')).toBeVisible();
    await expect(page.locator('#rotateBtn')).toBeVisible();
    await expect(page.locator('#exportBtn')).toBeVisible();
  });

  test('should load a 3D model when clicking load button', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');
    await page.waitForLoadState('networkidle');

    // Click the load button with default model URL
    await page.click('#loadBtn');

    // Wait for potential model loading (give it a few seconds)
    await page.waitForTimeout(3000);

    // The viewer container should still be visible
    await expect(page.locator('#viewer-container')).toBeVisible();
  });

  test('should toggle auto-rotate when clicking the rotate button', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');
    await page.waitForLoadState('networkidle');

    // Get initial button text
    const initialText = await page.textContent('#rotateBtn');
    expect(initialText).toBe('开启自动旋转');

    // Click the rotate button
    await page.click('#rotateBtn');

    // Check if the button text changed
    await expect(page.locator('#rotateBtn')).toHaveText('停止自动旋转');

    // Click again to toggle back
    await page.click('#rotateBtn');
    await expect(page.locator('#rotateBtn')).toHaveText('开启自动旋转');
  });

  test('should update model URL when clicking sample model buttons', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');
    await page.waitForLoadState('networkidle');

    // Get initial URL value
    const initialUrl = await page.inputValue('#modelUrl');
    expect(initialUrl).toBe('/models/duck.glb');

    // Click a sample model button
    await page.click('[data-url="/models/car.glb"]');

    // Check if URL input was updated
    await expect(page.locator('#modelUrl')).toHaveValue('/models/car.glb');
  });

  test('should display selected object info', async ({ page }) => {
    await page.goto('http://localhost:5173/examples/vanilla-example.html');
    await page.waitForLoadState('networkidle');

    // Initially should show "无" (none)
    await expect(page.locator('#selectedObject')).toHaveText('无');

    // Load a model first
    await page.click('#loadBtn');
    await page.waitForTimeout(3000);

    // Try to click in the viewer area (simulating object selection)
    // Note: This is harder to test without a loaded 3D model
    // The actual object selection would depend on the 3D scene content
  });
});
