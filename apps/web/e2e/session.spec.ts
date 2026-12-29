import { expect, signIn, test } from './support/test';

test('an ended session leads to the sign-in page and back again', async ({ page, context }) => {
  await signIn(page);
  await page.getByRole('combobox', { name: 'Filter by status' }).click();
  await page.getByRole('option', { name: 'Completed' }).click();
  await expect(page).toHaveURL('/dashboard?status=completed');

  await expect(page.getByText('1–10 of 195')).toBeVisible();

  // Without the cookie the API answers 401, just as after an expired or revoked session.
  await context.clearCookies();
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('Your session has ended. Sign in to continue.')).toBeVisible();

  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/dashboard?status=completed&page=2');
  await expect(page.getByText('11–20 of 195')).toBeVisible();
});

test('a wrong password is explained', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not right.')).toBeVisible();
});
