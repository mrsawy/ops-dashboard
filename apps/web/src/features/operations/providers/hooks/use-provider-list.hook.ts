import { useApiQuery } from '@/shared/query';
import { listProviders } from '../api/list-providers.action';
import { providerKeys } from '../keys';
import { providerVersions } from '../utils/provider-versions';

export const useProviderList = () =>
  useApiQuery({
    queryKey: providerKeys.all,
    queryFn: async ({ signal }) =>
      (await listProviders(signal)).map((provider) => providerVersions.reconcile(provider)),
  });
