import { useRouter } from 'next/navigation';
import { ErrorCode, type Session } from 'ops-shared';
import { sessionKeys } from '@/shared/access';
import { ApiError, setCsrfToken } from '@/shared/api';
import { useApiMutation, useIsMutating, useQueryClient } from '@/shared/query';
import { clearVersionStores } from '@/shared/realtime';
import { toast } from '@/shared/ui';
import { signOut } from '../api/sign-out.action';
import { authKeys } from '../keys';

const SIGN_OUT_KEY = authKeys.of('sign-out');

const hasEndedAnyway = (error: unknown) =>
  error instanceof ApiError && error.code === ErrorCode.Unauthenticated;

/** Leaves at once, and comes back if the API could not end the session. */
export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useApiMutation({
    mutationKey: SIGN_OUT_KEY,
    mutationFn: async () => {
      try {
        await signOut();
      } catch (error) {
        if (!hasEndedAnyway(error)) throw error;
      }
    },
    onMutate: async () => {
      const returnPath = `${location.pathname}${location.search}`;
      await queryClient.cancelQueries();
      const session = queryClient.getQueryData<Session | null>(sessionKeys.all);
      queryClient.setQueryData(sessionKeys.all, null);
      router.replace('/login');
      return { session, returnPath };
    },
    onSuccess: () => {
      // Nothing one person loaded is ever shown to the next one.
      queryClient.clear();
      // Null and not absent: a page that is still open must not ask for the session again.
      queryClient.setQueryData(sessionKeys.all, null);
      clearVersionStores();
      setCsrfToken(undefined);
    },
    onError: (error, _variables, previous) => {
      if (!previous) return;
      queryClient.setQueryData(sessionKeys.all, previous.session);
      router.replace(previous.returnPath);
      toast.error('You are still signed in', { description: error.message });
    },
  });
}

/** Signing in waits for this: the answer to a sign-out also removes the session cookie. */
export const useIsSigningOut = () => useIsMutating({ mutationKey: SIGN_OUT_KEY }) > 0;
