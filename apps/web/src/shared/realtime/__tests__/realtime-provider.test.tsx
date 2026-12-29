import { act, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { UserRole } from 'ops-shared';
import { describe, expect, it } from 'vitest';
import { socket } from '@/shared/testing/fake-socket';
import { useSession } from '@/shared/access';
import { API, mockApi } from '@/shared/testing/mock-api';
import { renderWithApp, sessionOf } from '@/shared/testing/render-with-app';
import { useRealtime } from '../realtime-provider';

const State = () => <output>{useRealtime().state}</output>;

describe('RealtimeProvider', () => {
  it('asks the API whether the session is over when the server closes the socket', async () => {
    let checks = 0;
    mockApi.use(
      http.get(`${API}/auth/me`, () => {
        checks += 1;
        return HttpResponse.json({ data: sessionOf(UserRole.Viewer) });
      }),
    );
    function Session() {
      useSession();
      return null;
    }
    renderWithApp(<Session />);
    act(() => socket.receive('disconnect', 'io server disconnect'));
    await waitFor(() => expect(checks).toBe(1), { timeout: 3_000 });
  });

  it('reports each state of the connection', () => {
    renderWithApp(<State />);
    const state = screen.getByRole('status');
    expect(state).toHaveTextContent('connecting');
    act(() => socket.receive('disconnect', 'transport close'));
    expect(state).toHaveTextContent('reconnecting');
    act(() => socket.io.receive('reconnect_attempt', 1));
    expect(state).toHaveTextContent('reconnecting');
    act(() => socket.io.receive('reconnect_attempt', 5));
    expect(state).toHaveTextContent('offline');
    act(() => socket.receive('connect'));
    expect(state).toHaveTextContent('live');
  });
});
