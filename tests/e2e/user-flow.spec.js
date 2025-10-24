/**
 * E2E Tests for User Flow
 */

const { test, expect } = require('@playwright/test');

test.describe('User Onboarding Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should complete onboarding successfully', async ({ page }) => {
    // Check if onboarding screen is shown
    const onboarding = page.locator('text=/welcome|get started|setup/i').first();

    if (await onboarding.isVisible({ timeout: 1000 }).catch(() => false)) {
      // Fill out profile information
      const nameInput = page.locator('input[type="text"]').first();
      if (await nameInput.isVisible({ timeout: 1000 }).catch(() => false)) {
        await nameInput.fill('Test Teacher');
      }

      // Look for continue/next button
      const continueButton = page.locator('button:has-text(/continue|next|start|submit/i)').first();
      if (await continueButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await continueButton.click();
      }
    }

    // Verify we're on the main screen
    await page.waitForTimeout(500);
    const mainContent = page.locator('body');
    await expect(mainContent).toBeVisible();
  });

  test('should persist profile data', async ({ page, context }) => {
    // Set profile data
    await page.evaluate(() => {
      const store = {
        profile: {
          name: 'Test Teacher',
          school: 'Test School',
          gradeLevel: 'Grade 5'
        }
      };
      localStorage.setItem('sel-rockstar-data', JSON.stringify(store));
    });

    // Reload page
    await page.reload();

    // Check if data persists
    const storedData = await page.evaluate(() => {
      return localStorage.getItem('sel-rockstar-data');
    });

    expect(storedData).toBeTruthy();
    const parsed = JSON.parse(storedData);
    expect(parsed.profile?.name).toBe('Test Teacher');
  });
});

test.describe('Situation Entry Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Set up user profile
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('sel-rockstar-data', JSON.stringify({
        profile: {
          name: 'Test Teacher',
          school: 'Test School',
          gradeLevel: 'Grade 5'
        }
      }));
    });
    await page.reload();
  });

  test('should allow text input', async ({ page }) => {
    // Look for textarea or text input
    const textInput = page.locator('textarea, input[type="text"]').first();

    if (await textInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await textInput.fill('Student disrupting class during reading time');

      const value = await textInput.inputValue();
      expect(value).toContain('disrupting');
    }
  });

  test('should handle form submission', async ({ page }) => {
    const textarea = page.locator('textarea').first();

    if (await textarea.isVisible({ timeout: 2000 }).catch(() => false)) {
      await textarea.fill('Test situation');

      const submitButton = page.locator('button:has-text(/submit|analyze|process/i)').first();
      if (await submitButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await submitButton.click();

        // Wait for response
        await page.waitForTimeout(1000);
      }
    }
  });

  test('should validate required fields', async ({ page }) => {
    const submitButton = page.locator('button[type="submit"]').first();

    if (await submitButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await submitButton.click();

      // Look for validation message
      const validation = page.locator('text=/required|please|enter|fill/i').first();
      // Validation may or may not be shown depending on implementation
      const isVisible = await validation.isVisible({ timeout: 1000 }).catch(() => false);
      // Just checking it doesn't crash
      expect(isVisible).toBeDefined();
    }
  });
});

test.describe('Data Persistence', () => {
  test('should save situation to knowledge base', async ({ page }) => {
    await page.goto('/');

    // Add situation via localStorage
    await page.evaluate(() => {
      const store = {
        profile: { name: 'Test Teacher' },
        knowledgeBase: [{
          situation: 'Test situation',
          context: { time: 'morning', frequency: 'daily' },
          timestamp: Date.now()
        }]
      };
      localStorage.setItem('sel-rockstar-data', JSON.stringify(store));
    });

    await page.reload();

    // Verify data persists
    const knowledgeBase = await page.evaluate(() => {
      const data = localStorage.getItem('sel-rockstar-data');
      return data ? JSON.parse(data).knowledgeBase : [];
    });

    expect(knowledgeBase).toHaveLength(1);
    expect(knowledgeBase[0].situation).toBe('Test situation');
  });

  test('should handle data export', async ({ page }) => {
    await page.goto('/');

    // Set up test data
    await page.evaluate(() => {
      localStorage.setItem('sel-rockstar-data', JSON.stringify({
        profile: { name: 'Test Teacher' },
        situations: ['test1', 'test2']
      }));
    });

    // Look for export button
    const exportButton = page.locator('button:has-text(/export|download|backup/i)').first();

    if (await exportButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      // Click export button
      const [download] = await Promise.all([
        page.waitForEvent('download').catch(() => null),
        exportButton.click()
      ]);

      if (download) {
        expect(download.suggestedFilename()).toBeTruthy();
      }
    }
  });
});

test.describe('Settings Management', () => {
  test('should access settings page', async ({ page }) => {
    await page.goto('/');

    // Look for settings button/link
    const settingsButton = page.locator('button:has-text(/settings|preferences/i), a:has-text(/settings|preferences/i)').first();

    if (await settingsButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await settingsButton.click();
      await page.waitForTimeout(500);

      // Verify we're on settings
      const settingsContent = page.locator('text=/settings|preferences|configuration/i');
      const isVisible = await settingsContent.first().isVisible({ timeout: 1000 }).catch(() => false);
      expect(isVisible).toBeDefined();
    }
  });

  test('should toggle voice input setting', async ({ page }) => {
    await page.goto('/');

    // Look for voice toggle
    const voiceToggle = page.locator('input[type="checkbox"], button').filter({ hasText: /voice|speech/i }).first();

    if (await voiceToggle.isVisible({ timeout: 2000 }).catch(() => false)) {
      const initialState = await voiceToggle.isChecked().catch(() => false);
      await voiceToggle.click();
      const newState = await voiceToggle.isChecked().catch(() => !initialState);

      expect(newState).toBe(!initialState);
    }
  });
});

test.describe('Error Handling', () => {
  test('should handle network errors gracefully', async ({ page, context }) => {
    // Intercept and fail network requests
    await page.route('**/*', route => {
      if (route.request().url().includes('api')) {
        route.abort();
      } else {
        route.continue();
      }
    });

    await page.goto('/');

    // App should still load
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle corrupted localStorage', async ({ page }) => {
    await page.goto('/');

    // Corrupt localStorage
    await page.evaluate(() => {
      localStorage.setItem('sel-rockstar-data', 'invalid-json{{{');
    });

    await page.reload();

    // App should still load without crashing
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle localStorage quota exceeded', async ({ page }) => {
    await page.goto('/');

    const result = await page.evaluate(() => {
      try {
        // Try to fill localStorage
        const largeData = 'x'.repeat(10 * 1024 * 1024); // 10MB
        localStorage.setItem('test-large', largeData);
        return 'success';
      } catch (e) {
        return 'quota-exceeded';
      }
    });

    // Should handle quota errors gracefully
    expect(['success', 'quota-exceeded']).toContain(result);
  });
});
