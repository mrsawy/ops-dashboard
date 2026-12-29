import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, findPending, signIn, test } from './support/test';

async function expectNoViolations(page: Page): Promise<void> {
  // Colours are measured when nothing fades any more.
  await page.waitForFunction(() =>
    document.getAnimations().every(({ playState, effect }) => {
      return playState !== 'running' || effect?.getTiming().iterations === Infinity;
    }),
  );
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' | ')}`,
  );
  expect(found).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('every page passes the automatic accessibility checks', async ({ page }) => {
      await page.goto('/login');
      await expectNoViolations(page);
      await signIn(page);
      await expectNoViolations(page);
      const { id } = await findPending(page);
      await page.getByRole('button', { name: `Open request ${id}` }).press('Enter');
      await expect(page.getByTestId('request-status')).toBeVisible();
      await expectNoViolations(page);
      await page.goto('/live');
      await expect(page.locator('.provider-pin').first()).toBeVisible();
      await expectNoViolations(page);
    });
  });
}

test('nothing is wider than a phone, and the theme choice is kept', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page);
  for (const path of ['/dashboard', '/live']) {
    await page.goto(path);
    await expect(page.getByTestId('connection-status')).toHaveText('Live');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
