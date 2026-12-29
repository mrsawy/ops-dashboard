import type { RequestChanges, ServiceRequest } from 'ops-shared';
import { VersionStore } from '@/shared/realtime';

export const requestVersions = new VersionStore<ServiceRequest, RequestChanges>(
  ({ status, provider, updatedAt }) => ({ status, provider, updatedAt }),
);
