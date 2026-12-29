import { act, screen, waitFor, within } from '@testing-library/react';
import { LIVE_EVENT, RequestStatus, type LiveEvent } from 'ops-shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { socket } from '@/shared/testing/fake-socket';
import { mockApi } from '@/shared/testing/mock-api';
import { renderWithApp } from '@/shared/testing/render-with-app';
import { createRequestsMock } from '../__mocks__/requests.mock';
import { useLiveRequests } from '../hooks/use-live-requests.hook';
import { RequestDashboardView } from '../views/request-dashboard/request-dashboard.view';

function LiveDashboard() {
  useLiveRequests();
  return <RequestDashboardView />;
}

const eventOf = (version: number, status: RequestStatus): LiveEvent => ({
  eventId: `event-${version}`,
  type: 'request.updated',
  entityId: 'REQ-0001',
  version,
  occurredAt: '2026-12-01T11:00:00.000Z',
  changes: { status, provider: null, updatedAt: '2026-12-01T11:00:00.000Z' },
});

/** Delivers an event and waits until React has drawn whatever came of it. */
const receive = (event: LiveEvent) =>
  act(async () => {
    socket.receive(LIVE_EVENT, event);
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

const rowText = () =>
  within(screen.getByRole('table', { name: 'Requests' }))
    .getByRole('button', { name: 'Open request REQ-0001' })
    .closest('tr')?.textContent;

describe('live request events', () => {
  let mock: ReturnType<typeof createRequestsMock>;
  beforeEach(async () => {
    mock = createRequestsMock();
    mockApi.use(...mock.handlers);
    renderWithApp(<LiveDashboard />);
    await waitFor(() => expect(rowText()).toContain('Pending'));
  });

  it('applies a newer event, then ignores duplicates and older events', async () => {
    await receive(eventOf(5, RequestStatus.Completed));
    expect(rowText()).toContain('Completed');
    // The same version again, with other content, shows that it really is skipped.
    await receive(eventOf(5, RequestStatus.Pending));
    expect(rowText()).toContain('Completed');
    await receive(eventOf(4, RequestStatus.Accepted));
    expect(rowText()).toContain('Completed');
  });

  it('refreshes the counts soon after, although an answer from the API is behind', async () => {
    await receive(eventOf(5, RequestStatus.Accepted));
    // The API's list still has version 1 of this request; its counts are new.
    mock.requests[1]!.status = RequestStatus.Cancelled;
    await waitFor(
      () => expect(screen.getByTestId(`count-${RequestStatus.Cancelled}`)).toHaveTextContent('1'),
      { timeout: 4_000 },
    );
    expect(rowText()).toContain('Accepted');
  });

  it('loads everything again after a reconnection', async () => {
    act(() => socket.receive('disconnect', 'transport close'));
    Object.assign(mock.requests[0]!, { status: RequestStatus.Cancelled, version: 9 });
    act(() => socket.receive('connect'));
    await waitFor(() => expect(rowText()).toContain('Cancelled'));
  });
});
