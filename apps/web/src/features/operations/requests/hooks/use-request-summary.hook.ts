import { useApiQuery } from '@/shared/query';
import { getRequestSummary } from '../api/get-request-summary.action';
import { requestKeys } from '../keys';

export const useRequestSummary = () =>
  useApiQuery({
    queryKey: requestKeys.summary,
    queryFn: ({ signal }) => getRequestSummary(signal),
  });
