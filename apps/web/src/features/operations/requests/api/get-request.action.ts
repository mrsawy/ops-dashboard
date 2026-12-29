import type { ServiceRequestDetails } from 'ops-shared';
import { apiClient } from '@/shared/api';

export const getRequest = (id: string, signal?: AbortSignal) =>
  apiClient.get<ServiceRequestDetails>(`/requests/${encodeURIComponent(id)}`, { signal });
