import type { PageEnvelope, RequestStatus, RequestSummary, ServiceRequest } from 'ops-shared';
import type { QueryClient } from '@/shared/query';
import { requestKeys } from '../keys';

/** Changes one request everywhere it is on screen: in every loaded list and in its details. */
export function patchRequest(
  queryClient: QueryClient,
  id: string,
  changes: Partial<ServiceRequest>,
): void {
  queryClient.setQueriesData<PageEnvelope<ServiceRequest>>(
    { queryKey: requestKeys.lists },
    (page) =>
      page?.data.some((request) => request.id === id)
        ? {
            ...page,
            data: page.data.map((request) =>
              request.id === id ? { ...request, ...changes } : request,
            ),
          }
        : page,
  );
  queryClient.setQueryData<ServiceRequest>(
    requestKeys.details(id),
    (request) => request && { ...request, ...changes },
  );
}

/** Moves one request from one count to another. */
export function shiftSummary(
  queryClient: QueryClient,
  from: RequestStatus,
  to: RequestStatus,
): void {
  queryClient.setQueryData<RequestSummary>(
    requestKeys.summary,
    (summary) => summary && { ...summary, [from]: summary[from] - 1, [to]: summary[to] + 1 },
  );
}
