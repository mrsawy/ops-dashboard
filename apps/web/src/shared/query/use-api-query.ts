import { useQuery, type QueryKey, type UseQueryOptions } from '@tanstack/react-query';
import type { ApiError } from '@/shared/api';

export const useApiQuery = <Data, Selected = Data>(
  options: UseQueryOptions<Data, ApiError, Selected, QueryKey>,
) => useQuery(options);
