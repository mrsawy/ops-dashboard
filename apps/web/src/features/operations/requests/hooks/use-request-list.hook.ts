import { STALE, keepPreviousData, useApiQuery } from '@/shared/query';
import { listRequests } from '../api/list-requests.action';
import { requestKeys } from '../keys';
import type { RequestListParams } from '../types/request-list-params';
import { requestVersions } from '../utils/request-versions';

export const useRequestList = (params: RequestListParams) =>
  useApiQuery({
    queryKey: requestKeys.list(params),
    queryFn: async ({ signal }) => {
      const page = await listRequests(params, signal);
      return { ...page, data: page.data.map((request) => requestVersions.reconcile(request)) };
    },
    staleTime: STALE.short,
    // The old page stays while the next one loads, so the table does not jump.
    placeholderData: keepPreviousData,
  });
