import { screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { ErrorCode, UserRole } from 'ops-shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { API, mockApi } from '@/shared/testing/mock-api';
import { renderWithApp } from '@/shared/testing/render-with-app';
import { createRequestsMock, errorOf } from '../__mocks__/requests.mock';
import { RequestDashboardView } from '../views/request-dashboard/request-dashboard.view';

const table = () => screen.findByRole('table', { name: 'Requests' });
const rowIds = async () =>
  within(await table())
    .getAllByRole('button', { name: /^Open request/ })
    .map(({ textContent }) => textContent);

describe('request dashboard', () => {
  beforeEach(() => mockApi.use(...createRequestsMock().handlers));

  it('pages through the list on the API side and keeps the page in the address', async () => {
    const { user } = renderWithApp(<RequestDashboardView />);
    await waitFor(async () => expect((await rowIds())[0]).toBe('REQ-0001'));
    expect(await rowIds()).toHaveLength(10);

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    await waitFor(async () => expect((await rowIds())[0]).toBe('REQ-0011'));
    expect(location.search).toBe('?page=2');
    expect(screen.getByText('11–20 of 25')).toBeInTheDocument();
  });

  it('reads the filter from the address, and starts a new search at page one', async () => {
    history.replaceState(null, '', '/dashboard?status=completed&page=1');
    const { user } = renderWithApp(<RequestDashboardView />);
    expect(await screen.findByText('1–5 of 5')).toBeInTheDocument();

    history.pushState(null, '', '/dashboard?page=3');
    expect(await screen.findByText('21–25 of 25')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'customer 7');
    expect(await screen.findByText('1–1 of 1')).toBeInTheDocument();
    expect(new URLSearchParams(location.search).get('page')).toBeNull();
  });

  it('offers a way out of a search without results', async () => {
    history.replaceState(null, '', '/dashboard?search=nobody');
    const { user } = renderWithApp(<RequestDashboardView />);
    expect(await screen.findByText('No requests match')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText('1–10 of 25')).toBeInTheDocument();
  });

  it('shows a failure and recovers when the user tries again', async () => {
    let isDown = true;
    mockApi.use(
      http.get(`${API}/requests`, () => (isDown ? errorOf(500, ErrorCode.Internal) : undefined)),
    );
    const { user } = renderWithApp(<RequestDashboardView />);
    const title = await screen.findByText('The requests could not be loaded');
    isDown = false;
    await user.click(
      within(title.closest('[role=alert]') as HTMLElement).getByRole('button', {
        name: 'Try again',
      }),
    );
    expect(await screen.findByText('1–10 of 25')).toBeInTheDocument();
    expect(screen.queryByText('The requests could not be loaded')).not.toBeInTheDocument();
  });

  it('explains when the server cannot be reached', async () => {
    mockApi.use(http.get(`${API}/requests`, () => HttpResponse.error()));
    renderWithApp(<RequestDashboardView />);
    expect(await screen.findByText(/server cannot be reached/i)).toBeInTheDocument();
  });

  it('shows a viewer the details without a way to cancel', async () => {
    history.replaceState(null, '', '/dashboard?request=REQ-0001');
    renderWithApp(<RequestDashboardView />, UserRole.Viewer);
    const details = await screen.findByRole('dialog');
    expect(await within(details).findByText('51.54000, -0.14000')).toBeInTheDocument();
    expect(within(details).queryByRole('button', { name: 'Cancel request' })).toBeNull();
  });
});
