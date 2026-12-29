import type { ServiceRequest } from 'ops-shared';
import { apiClient } from '@/shared/api';
import type { RequestListParams } from '../types/request-list-params';

export const listRequests = (params: RequestListParams, signal?: AbortSignal) =>
  apiClient.getPage<ServiceRequest>('/requests', { params, signal });
