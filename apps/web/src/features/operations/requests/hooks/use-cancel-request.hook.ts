import { ErrorCode, RequestStatus } from 'ops-shared';
import { useApiMutation, useIsMutating, useQueryClient } from '@/shared/query';
import { toast } from '@/shared/ui';
import { cancelRequest } from '../api/cancel-request.action';
import { requestKeys } from '../keys';
import { patchRequest, shiftSummary } from '../utils/request-cache';
import { requestVersions } from '../utils/request-versions';

/**
 * Shows the request as cancelled at once, then takes the server's answer, or goes back to what the
 * server last confirmed. The optimistic change keeps the old version number, so any live event that
 * arrives in the meantime is newer and wins.
 */
export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useApiMutation({
    mutationKey: requestKeys.cancel,
    mutationFn: cancelRequest,
    onMutate: async (id: string) => {
      // An answer already on its way would overwrite the optimistic change.
      await queryClient.cancelQueries({ queryKey: requestKeys.all });
      const wasPending = requestVersions.confirmed(id)?.status === RequestStatus.Pending;
      patchRequest(queryClient, id, { status: RequestStatus.Cancelled });
      if (wasPending) shiftSummary(queryClient, RequestStatus.Pending, RequestStatus.Cancelled);
      return { wasPending };
    },
    onSuccess: (request, id) => {
      patchRequest(queryClient, id, requestVersions.reconcile(request));
      toast.success(`Request ${id} is cancelled`);
    },
    onError: (error, id, context) => {
      const confirmed = requestVersions.confirmed(id);
      if (confirmed) patchRequest(queryClient, id, confirmed);
      if (context?.wasPending) {
        shiftSummary(queryClient, RequestStatus.Cancelled, RequestStatus.Pending);
      }
      const title =
        error.code === ErrorCode.RequestNotPending
          ? 'The request changed before it could be cancelled'
          : `Request ${id} was not cancelled`;
      toast.error(title, { description: error.message });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: requestKeys.all }),
  });
}

/** True while a cancellation is on its way, wherever it was started. */
export const useIsCancelling = () => useIsMutating({ mutationKey: requestKeys.cancel }) > 0;
