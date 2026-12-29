import type { Provider } from 'ops-shared';
import { apiClient } from '@/shared/api';

export const listProviders = (signal?: AbortSignal) =>
  apiClient.get<Provider[]>('/providers', { signal });
