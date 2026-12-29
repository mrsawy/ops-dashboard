import { countOf, expect, findPending, rowOf, signIn, test } from './support/test';

test('status changes appear without a reload', async ({ page, simulator }) => {
  await signIn(page);
  const pending = await countOf(page, 'pending');
  const { id } = await findPending(page);
  await expect(rowOf(page, id)).toContainText('Pending');
  await simulator.transition(id, 'accepted');
  await expect(rowOf(page, id)).toContainText('Accepted');
  await expect(page.getByTestId('count-pending')).toHaveText(String(pending - 1));
});

test('changes missed while offline are caught up on', async ({ page, context, simulator }) => {
  await signIn(page);
  const { id } = await findPending(page);
  await context.setOffline(true);
  await expect(page.getByTestId('connection-status')).toHaveText('Offline');
  await expect(page.getByText(/may be out of date/)).toBeVisible();

  await simulator.transition(id, 'cancelled');
  await expect(rowOf(page, id)).toContainText('Pending');

  await context.setOffline(false);
  await expect(page.getByTestId('connection-status')).toHaveText('Live', { timeout: 15_000 });
  await expect(rowOf(page, id)).toContainText('Cancelled');
});

test('a dropped connection comes back by itself', async ({ page, simulator }) => {
  await signIn(page);
  await simulator.dropConnections();
  await expect(page.getByTestId('connection-status')).toHaveText('Reconnecting');
  await expect(page.getByTestId('connection-status')).toHaveText('Live', { timeout: 15_000 });
});

test('providers move on the map and in the list, and a silent one is stale', async ({
  page,
  simulator,
}) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Live operations' }).click();
  const moving = page.getByTestId('provider-PRV-01');
  const location = moving.getByTestId('provider-location');
  await expect(location).toBeVisible();
  await expect(page.getByTestId('provider-PRV-15')).toContainText('Stale');
  await expect(moving).not.toContainText('Stale');

  // Close up, no marker is grouped with others.
  await moving.getByRole('button').click();
  const pin = page.locator('.leaflet-marker-icon', { has: page.locator('[data-selected=true]') });
  await expect(pin).toBeVisible();
  const positionBefore = await pin.boundingBox();
  const textBefore = await location.textContent();
  await simulator.step(6);
  await expect(location).not.toHaveText(textBefore ?? '');
  await expect.poll(() => pin.boundingBox()).not.toEqual(positionBefore);

  // The tile server is blocked in these tests.
  await expect(page.getByText('The map background is not available.')).toBeVisible();
});
