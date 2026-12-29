import { useEffect, useRef } from 'react';
import { useQueryClient } from '@/shared/query';
import { useLiveEvent } from '@/shared/realtime';
import { requestKeys } from '../keys';
import { patchRequest } from '../utils/request-cache';
import { requestVersions } from '../utils/request-versions';

/** Lists and counts are asked for again at most once in this time, however many events arrive. */
export const REFRESH_INTERVAL_MS = 2_000;

/**
 * Applies status changes to what is on screen at once. A change can also move a request to another
 * page, filter or count, which only the API can tell, so lists and counts are refetched soon after.
 */
export function useLiveRequests(): void {
  const queryClient = useQueryClient();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const scheduleRefresh = () => {
    timer.current ??= setTimeout(() => {
      timer.current = undefined;
      // An answer from before the cancellation would undo what the user just saw.
      if (queryClient.isMutating({ mutationKey: requestKeys.cancel }) > 0) {
        scheduleRefresh();
        return;
      }
      void queryClient.invalidateQueries({ queryKey: requestKeys.lists });
      void queryClient.invalidateQueries({ queryKey: requestKeys.summary });
    }, REFRESH_INTERVAL_MS);
  };

  useLiveEvent('request.updated', ({ entityId, version, changes }) => {
    if (!requestVersions.accept(entityId, version, changes)) return;
    patchRequest(queryClient, entityId, { ...changes, version });
    scheduleRefresh();
  });
}
