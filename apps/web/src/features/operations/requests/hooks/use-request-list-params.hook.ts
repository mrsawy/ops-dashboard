import {
  DEFAULT_REQUEST_PAGE_SIZE,
  MAX_REQUEST_SEARCH_LENGTH,
  REQUEST_PAGE_SIZES,
  RequestSortField,
  RequestStatus,
  SortOrder,
} from 'ops-shared';
import { useCallback, useMemo } from 'react';
import { useUrlParams } from '@/shared/hooks/use-url-params.hook';
import type { RequestListParams } from '../types/request-list-params';

const oneOf = <Value extends string>(values: Record<string, Value>, given: string | null) =>
  Object.values(values).find((value) => value === given);

/** The table's state, read from the address. Anything there that is not valid counts as absent. */
export function useRequestListParams() {
  const { params, update } = useUrlParams();

  const listParams = useMemo<RequestListParams>(() => {
    const page = Number(params.get('page'));
    const pageSize = Number(params.get('pageSize'));
    return {
      search: params.get('search')?.slice(0, MAX_REQUEST_SEARCH_LENGTH) || undefined,
      status: oneOf(RequestStatus, params.get('status')),
      sort: oneOf(RequestSortField, params.get('sort')) ?? RequestSortField.CreatedAt,
      order: oneOf(SortOrder, params.get('order')) ?? SortOrder.Desc,
      page: Number.isInteger(page) && page > 0 ? page : 1,
      pageSize: REQUEST_PAGE_SIZES.find((size) => size === pageSize) ?? DEFAULT_REQUEST_PAGE_SIZE,
    };
  }, [params]);

  /** A new filter, order or page size starts again at the first page. */
  const setListParams = useCallback(
    ({ page, ...rest }: Partial<RequestListParams>, how: 'push' | 'replace' = 'push') =>
      update(
        {
          ...Object.fromEntries(
            Object.entries(rest).map(([name, value]) => [name, value?.toString()]),
          ),
          page: page && page > 1 ? String(page) : undefined,
        },
        how,
      ),
    [update],
  );

  return { listParams, setListParams };
}
