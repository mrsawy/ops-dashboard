import type { ServiceRequestDetails } from 'ops-shared';
import { apiClient } from '@/shared/api';

export const cancelRequest = (id: string) =>
  apiClient.post<ServiceRequestDetails>(`/requests/${encodeURIComponent(id)}/cancel`);
