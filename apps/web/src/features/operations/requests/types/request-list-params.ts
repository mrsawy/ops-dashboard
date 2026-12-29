import type { RequestSortField, RequestStatus, SortOrder } from 'ops-shared';

export interface RequestFilter {
  search?: string;
  status?: RequestStatus;
  sort: RequestSortField;
  order: SortOrder;
}

export interface RequestListParams extends RequestFilter {
  page: number;
  pageSize: number;
}
