import { useApiQuery } from '@/shared/query';
import { getRequest } from '../api/get-request.action';
import { requestKeys } from '../keys';
import { requestVersions } from '../utils/request-versions';

export const useRequestDetails = (id: string) =>
  useApiQuery({
    queryKey: requestKeys.details(id),
    queryFn: async ({ signal }) => requestVersions.reconcile(await getRequest(id, signal)),
  });
