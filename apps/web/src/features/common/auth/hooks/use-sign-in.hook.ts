import { useRouter } from 'next/navigation';
import { sessionKeys } from '@/shared/access';
import { useApiMutation, useQueryClient } from '@/shared/query';
import { signIn } from '../api/sign-in.action';

/** Not optimistic: who signs in, and in which role, is not known until the API answers. */
export function useSignIn(returnPath: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useApiMutation({
    mutationFn: signIn,
    onSuccess: (session) => {
      queryClient.setQueryData(sessionKeys.all, session);
      router.replace(returnPath);
    },
  });
}
