import { screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { sessionKeys } from '@/shared/access';
import { API, mockApi } from '@/shared/testing/mock-api';
import { router } from '@/shared/testing/next-navigation';
import { renderWithApp } from '@/shared/testing/render-with-app';
import { useSignOut } from '../hooks/use-sign-out.hook';

function SignOutButton() {
  const { mutate } = useSignOut();
  return <button onClick={() => mutate()}>Sign out</button>;
}

describe('signing out', () => {
  beforeEach(() => router.replace.mockClear());

  it('leaves at once and forgets what was loaded', async () => {
    mockApi.use(http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 })));
    const { user, queryClient } = renderWithApp(<SignOutButton />);
    queryClient.setQueryData(['requests', 'summary'], { pending: 1 });
    await user.click(screen.getByRole('button'));
    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/login');
    await waitFor(() => expect(queryClient.getQueryData(['requests', 'summary'])).toBeUndefined());
  });

  it('comes back when the session could not be ended', async () => {
    mockApi.use(http.post(`${API}/auth/logout`, () => HttpResponse.error()));
    const { user, queryClient } = renderWithApp(<SignOutButton />);
    const session = queryClient.getQueryData(sessionKeys.all);
    await user.click(screen.getByRole('button'));
    expect(await screen.findByText('You are still signed in')).toBeInTheDocument();
    expect(router.replace).toHaveBeenLastCalledWith('/dashboard');
    expect(queryClient.getQueryData(sessionKeys.all)).toEqual(session);
  });
});
