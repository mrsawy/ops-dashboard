import { API_URL, WEB_URL } from './support/urls';
import { countOf, expect, findPending, signIn, test } from './support/test';

test('an admin signs in, finds a request, cancels it and signs out', async ({ page }) => {
  await signIn(page);
  const { id } = await findPending(page);
  const pending = await countOf(page, 'pending');
  const cancelled = await countOf(page, 'cancelled');

  await page.getByRole('searchbox').fill(id);
  await expect(page.getByText('1–1 of 1')).toBeVisible();
  await page.getByRole('button', { name: `Open request ${id}` }).click();
  await expect(page.getByTestId('request-status')).toHaveText('Pending');
  await expect(page.getByText('Pickup')).toBeVisible();

  await page.getByRole('button', { name: 'Cancel request' }).click();
  await page.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(page.getByTestId('request-status')).toHaveText('Cancelled');
  await expect(page.getByText(`Request ${id} is cancelled`)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancel request' })).toHaveCount(0);

  // A reload shows what the API holds, not what the page remembers. The address opens the same sheet.
  await page.reload();
  await expect(page.getByTestId('request-status')).toHaveText('Cancelled');
  await page.keyboard.press('Escape');
  expect(await countOf(page, 'pending')).toBe(pending - 1);
  expect(await countOf(page, 'cancelled')).toBe(cancelled + 1);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?next=/);
});

test('a viewer can look but not cancel, not even by calling the API', async ({ page }) => {
  await signIn(page, 'viewer');
  await expect(page.getByText('Read-only', { exact: true })).toBeVisible();
  const { id } = await findPending(page);
  await page.goto(`/dashboard?request=${id}`);
  await expect(page.getByTestId('request-status')).toHaveText('Pending');
  await expect(page.getByRole('button', { name: 'Cancel request' })).toHaveCount(0);

  const { data: session } = await (await page.request.get(`${API_URL}/auth/me`)).json();
  const response = await page.request.post(`${API_URL}/requests/${id}/cancel`, {
    headers: { Origin: WEB_URL, 'X-CSRF-Token': session.csrfToken },
  });
  expect(response.status()).toBe(403);
});
