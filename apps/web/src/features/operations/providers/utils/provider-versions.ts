import type { Provider, ProviderChanges } from 'ops-shared';
import { VersionStore } from '@/shared/realtime';

export const providerVersions = new VersionStore<Provider, ProviderChanges>(
  ({ status, location, locationUpdatedAt }) => ({ status, location, locationUpdatedAt }),
);
