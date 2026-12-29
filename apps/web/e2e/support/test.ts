import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import type { RequestStatus, ServiceRequest } from 'ops-shared';
import { API_URL, WEB_URL } from './urls';

/** Drives the simulator by hand, so nothing on the page depends on timing. */
class Simulator {
  constructor(private readonly request: APIRequestContext) {}

  reset = () => this.post('reset');
  step = (ticks: number) => this.post('step', { ticks });
  dropConnections = () => this.post('drop-connections');
  transition = (requestId: string, status: `${RequestStatus}`) =>
    this.post('transition', { requestId, status });

  private async post(path: string, data: object = {}): Promise<void> {
    const response = await this.request.post(`${API_URL}/simulator/${path}`, {
      data,
      headers: { Origin: WEB_URL },
    });
    expect(response.status()).toBe(204);
  }
}

export const test = base.extend<{ simulator: Simulator }>({
  simulator: [
    async ({ request }, use) => {
      const simulator = new Simulator(request);
      await simulator.reset();
      await use(simulator);
    },
    { auto: true },
  ],
  page: async ({ page }, use) => {
    await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
    await use(page);
  },
});

export async function signIn(page: Page, role: 'admin' | 'viewer' = 'admin'): Promise<void> {
  await page.goto('/');
  if (role === 'viewer')
    await page.getByRole('button', { name: 'Fill in Read-only viewer' }).click();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('count-pending')).toBeVisible();
  await expect(page.getByTestId('connection-status')).toHaveText('Live');
}

export const countOf = async (page: Page, status: `${RequestStatus}`) =>
  Number(await page.getByTestId(`count-${status}`).textContent());

/** The first pending request, read with the page's own session. */
export async function findPending(page: Page): Promise<ServiceRequest> {
  const response = await page.request.get(`${API_URL}/requests?status=pending&pageSize=1`);
  return (await response.json()).data[0];
}

export const rowOf = (page: Page, id: string) =>
  page.getByRole('row').filter({ has: page.getByRole('button', { name: `Open request ${id}` }) });

export { expect };
