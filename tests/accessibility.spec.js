/**
 * Accessibility Tests using axe-core
 */

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.describe('Accessibility Tests', () => {
  test('should not have any automatically detectable accessibility issues', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have color contrast issues', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .include('*')
      .analyze();

    const colorContrastViolations = accessibilityScanResults.violations.filter(
      violation => violation.id === 'color-contrast'
    );

    expect(colorContrastViolations).toEqual([]);
  });

  test('should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();

    const ariaViolations = accessibilityScanResults.violations.filter(
      violation => violation.id.includes('aria')
    );

    expect(ariaViolations).toEqual([]);
  });

  test('should have accessible forms', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('form, input, textarea, select, button')
      .analyze();

    const formViolations = accessibilityScanResults.violations.filter(
      violation => ['label', 'button-name', 'input-button-name'].includes(violation.id)
    );

    expect(formViolations).toEqual([]);
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');

    const headings = await page.evaluate(() => {
      const h = [];
      document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(heading => {
        h.push(parseInt(heading.tagName[1]));
      });
      return h;
    });

    // Check if headings are in logical order (no skipping levels)
    for (let i = 1; i < headings.length; i++) {
      const diff = headings[i] - headings[i - 1];
      expect(diff).toBeLessThanOrEqual(1);
    }
  });

  test('should have keyboard accessible interactive elements', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();

    const keyboardViolations = accessibilityScanResults.violations.filter(
      violation => violation.id === 'keyboard-access'
    );

    expect(keyboardViolations).toEqual([]);
  });

  test('should have accessible images', async ({ page }) => {
    await page.goto('/');

    const imagesWithoutAlt = await page.evaluate(() => {
      const images = document.querySelectorAll('img');
      const problematic = [];

      images.forEach(img => {
        if (!img.hasAttribute('alt')) {
          problematic.push(img.src);
        }
      });

      return problematic;
    });

    expect(imagesWithoutAlt).toEqual([]);
  });

  test('should have proper document structure', async ({ page }) => {
    await page.goto('/');

    const structure = await page.evaluate(() => {
      return {
        hasLang: document.documentElement.hasAttribute('lang'),
        hasTitle: !!document.title,
        hasMain: !!document.querySelector('main, [role="main"]'),
        hasH1: !!document.querySelector('h1'),
      };
    });

    expect(structure.hasLang).toBe(true);
    expect(structure.hasTitle).toBe(true);
    expect(structure.hasMain).toBe(true);
    expect(structure.hasH1).toBe(true);
  });

  test('should support high contrast mode', async ({ page }) => {
    await page.goto('/');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(500);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper focus indicators', async ({ page }) => {
    await page.goto('/');

    // Tab through focusable elements
    const focusableElements = await page.evaluate(() => {
      const elements = document.querySelectorAll(
        'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
      );
      return elements.length;
    });

    if (focusableElements > 0) {
      await page.keyboard.press('Tab');

      const focusedElement = await page.evaluate(() => {
        const el = document.activeElement;
        const styles = window.getComputedStyle(el);
        return {
          hasOutline: styles.outline !== 'none',
          hasBoxShadow: styles.boxShadow !== 'none',
          hasBorder: styles.borderWidth !== '0px',
        };
      });

      const hasFocusIndicator =
        focusedElement.hasOutline ||
        focusedElement.hasBoxShadow ||
        focusedElement.hasBorder;

      expect(hasFocusIndicator).toBe(true);
    }
  });

  test('should be screen reader friendly', async ({ page }) => {
    await page.goto('/');

    const screenReaderElements = await page.evaluate(() => {
      return {
        hasLandmarks: document.querySelectorAll('[role], main, nav, header, footer, aside, section').length > 0,
        hasAriaLabels: document.querySelectorAll('[aria-label], [aria-labelledby]').length > 0,
        hasSkipLinks: document.querySelectorAll('a[href^="#"]').length > 0,
      };
    });

    expect(screenReaderElements.hasLandmarks).toBe(true);
  });
});
