import { act, screen, waitFor, within } from '@testing-library/react';
import { http } from 'msw';
import { ErrorCode, LIVE_EVENT, RequestStatus, type LiveEvent } from 'ops-shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { socket } from '@/shared/testing/fake-socket';
import { API, mockApi } from '@/shared/testing/mock-api';
import { renderWithApp } from '@/shared/testing/render-with-app';
import { createRequestsMock, errorOf } from '../__mocks__/requests.mock';
import { useLiveRequests } from '../hooks/use-live-requests.hook';
import { RequestDashboardView } from '../views/request-dashboard/request-dashboard.view';

function LiveDashboard() {
  useLiveRequests();
  return <RequestDashboardView />;
}

/** Holds an answer back until the test lets it go. */
function createGate() {
  let open = () => {};
  const opened = new Promise<void>((resolve) => (open = resolve));
  return { open: () => open(), opened };
}

const count = (status: RequestStatus) => screen.getByTestId(`count-${status}`).textContent;
const openStatus = () => screen.getByTestId('request-status').textContent;

describe('cancelling a request', () => {
  let mock: ReturnType<typeof createRequestsMock>;
  beforeEach(() => {
    mock = createRequestsMock();
    mockApi.use(...mock.handlers);
    history.replaceState(null, '', '/dashboard?request=REQ-0001');
  });

  async function confirmCancel() {
    const app = renderWithApp(<LiveDashboard />);
    await screen.findByTestId(`count-${RequestStatus.Pending}`);
    await app.user.click(await screen.findByRole('button', { name: 'Cancel request' }));
    const dialog = await screen.findByRole('alertdialog');
    await app.user.click(within(dialog).getByRole('button', { name: 'Yes, cancel it' }));
    return app;
  }

  it('does nothing until it is confirmed', async () => {
    const { user } = renderWithApp(<LiveDashboard />);
    await user.click(await screen.findByRole('button', { name: 'Cancel request' }));
    await user.click(await screen.findByRole('button', { name: 'Keep request' }));
    expect(mock.requests[0]?.status).toBe(RequestStatus.Pending);
    expect(openStatus()).toBe('Pending');
  });

  it('changes status and counts before the server answers, and keeps them after', async () => {
    const gate = createGate();
    let calls = 0;
    mockApi.use(
      http.post(`${API}/requests/:id/cancel`, async () => {
        calls += 1;
        await gate.opened;
        return undefined; // On to the mock's own handler.
      }),
    );
    await confirmCancel();
    await waitFor(() => expect(openStatus()).toBe('Cancelled'));
    expect(count(RequestStatus.Pending)).toBe('19');
    expect(count(RequestStatus.Cancelled)).toBe('1');
    expect(screen.queryByRole('button', { name: 'Cancel request' })).toBeNull();

    gate.open();
    expect(await screen.findByText('Request REQ-0001 is cancelled')).toBeInTheDocument();
    expect(openStatus()).toBe('Cancelled');
    expect(calls).toBe(1);
  });

  it('goes back when the server fails', async () => {
    const gate = createGate();
    mockApi.use(
      http.post(`${API}/requests/:id/cancel`, async () => {
        await gate.opened;
        return errorOf(500, ErrorCode.Internal, 'Something went wrong.');
      }),
    );
    await confirmCancel();
    await waitFor(() => expect(openStatus()).toBe('Cancelled'));
    gate.open();
    expect(await screen.findByText('Request REQ-0001 was not cancelled')).toBeInTheDocument();
    expect(openStatus()).toBe('Pending');
    expect(count(RequestStatus.Pending)).toBe('20');
    expect(count(RequestStatus.Cancelled)).toBe('0');
  });

  it('shows the real status when someone else was faster', async () => {
    const gate = createGate();
    mockApi.use(
      http.post(`${API}/requests/:id/cancel`, async () => {
        await gate.opened;
        return errorOf(409, ErrorCode.RequestNotPending, 'Request REQ-0001 is already accepted.');
      }),
    );
    await confirmCancel();
    await waitFor(() => expect(openStatus()).toBe('Cancelled'));

    const provider = { id: 'PRV-01', name: 'Amelia Hart' };
    const changes = { status: RequestStatus.Accepted, provider, updatedAt: '2026-12-01T11:00:00Z' };
    Object.assign(mock.requests[0]!, changes, { version: 2 });
    const event: LiveEvent = {
      eventId: 'e1',
      type: 'request.updated',
      entityId: 'REQ-0001',
      version: 2,
      occurredAt: changes.updatedAt,
      changes,
    };
    act(() => socket.receive(LIVE_EVENT, event));
    await waitFor(() => expect(openStatus()).toBe('Accepted'));

    gate.open();
    expect(await screen.findByText(/changed before it could be cancelled/)).toBeInTheDocument();
    expect(openStatus()).toBe('Accepted');
  });
});
