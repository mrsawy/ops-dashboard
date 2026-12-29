import type { RequestSummary } from 'ops-shared';
import { apiClient } from '@/shared/api';

export const getRequestSummary = (signal?: AbortSignal) =>
  apiClient.get<RequestSummary>('/requests/summary', { signal });
