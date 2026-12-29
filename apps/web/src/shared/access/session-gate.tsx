'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { onUnauthenticated } from '@/shared/api';
import { useQueryClient } from '@/shared/query';
import { ErrorState, Skeleton } from '@/shared/ui';
import { sessionKeys } from './session-keys';
import { useSessionQuery } from './use-session.hook';

/** The longest delay a browser timer can hold. */
const MAX_TIMER_MS = 2 ** 31 - 1;

/** Shows its content to signed-in users only, and leaves for the sign-in page when a session ends. */
export function SessionGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, error, isFetching, refetch } = useSessionQuery();
  const expiresAt = session?.expiresAt;

  useEffect(
    () =>
      onUnauthenticated(() => {
        // Null means that the user is signing out: that is already on its way to the sign-in page.
        if (queryClient.getQueryData(sessionKeys.all) === null) return;
        const next = encodeURIComponent(`${location.pathname}${location.search}`);
        // A full page load, so nothing of the old session stays in memory.
        location.replace(`/login?reason=expired&next=${next}`);
      }),
    [queryClient],
  );

  // Signed out, but here again, for example with the browser's back button.
  const isSignedOut = session === null;
  useEffect(() => {
    if (isSignedOut) router.replace('/login');
  }, [isSignedOut, router]);

  // Asks the API as soon as the session should be over, even if the user is only watching.
  useEffect(() => {
    if (!expiresAt) return;
    const remaining = Math.max(0, new Date(expiresAt).getTime() - Date.now()) + 500;
    const timer = setTimeout(() => void refetch(), Math.min(remaining, MAX_TIMER_MS));
    return () => clearTimeout(timer);
  }, [expiresAt, refetch]);

  if (session) return children;
  if (error && error.status !== 401) {
    return (
      <main className="grid min-h-svh place-items-center">
        <ErrorState
          title="The dashboard could not be opened"
          message={error.message}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </main>
    );
  }
  return (
    <div
      role="status"
      aria-label="Loading the dashboard"
      className="flex min-h-svh flex-col gap-4 p-6"
    >
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
