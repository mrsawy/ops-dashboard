import type { Provider } from 'ops-shared';
import { useQueryClient } from '@/shared/query';
import { useLiveEvent } from '@/shared/realtime';
import { providerKeys } from '../keys';
import { providerVersions } from '../utils/provider-versions';

/** Applies new positions and states. An event carries all of them, so nothing is refetched. */
export function useLiveProviders(): void {
  const queryClient = useQueryClient();
  useLiveEvent('provider.updated', ({ entityId, version, changes }) => {
    if (!providerVersions.accept(entityId, version, changes)) return;
    queryClient.setQueryData<Provider[]>(providerKeys.all, (providers) =>
      providers?.map((provider) =>
        provider.id === entityId ? { ...provider, ...changes, version } : provider,
      ),
    );
  });
}
