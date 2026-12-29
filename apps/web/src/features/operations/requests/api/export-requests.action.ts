import { apiClient } from '@/shared/api';
import type { RequestFilter } from '../types/request-list-params';

export const exportRequests = ({ search, status, sort, order }: RequestFilter) =>
  apiClient.getFile('/requests/export', { params: { search, status, sort, order } });
