import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserRole, type Session } from 'ops-shared';
import type { ReactNode } from 'react';
import { sessionKeys } from '@/shared/access';
import { QueryClientProvider, createQueryClient } from '@/shared/query';
import { RealtimeProvider } from '@/shared/realtime';
import { Toaster, TooltipProvider } from '@/shared/ui';

export const sessionOf = (role: UserRole): Session => ({
  user: { id: 'USR-1', name: 'Test User', email: 'user@ops.test', role },
  csrfToken: 'csrf',
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
});

/** Everything the signed-in pages have around them, with the session already loaded. */
export function renderWithApp(children: ReactNode, role = UserRole.OperationsAdmin) {
  const queryClient = createQueryClient();
  const { queries, mutations } = queryClient.getDefaultOptions();
  // Retries stay on, but without the wait between them.
  queryClient.setDefaultOptions({ queries: { ...queries, retryDelay: 0 }, mutations });
  queryClient.setQueryData(sessionKeys.all, sessionOf(role));
  render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RealtimeProvider>{children}</RealtimeProvider>
      </TooltipProvider>
      <Toaster />
    </QueryClientProvider>,
  );
  return { queryClient, user: userEvent.setup() };
}
