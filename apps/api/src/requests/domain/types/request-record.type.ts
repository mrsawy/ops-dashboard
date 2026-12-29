import type { Place, RequestStatus } from 'ops-shared';

export interface RequestRecord {
  id: string;
  customer: string;
  providerId: string | null;
  status: RequestStatus;
  pickup: Place;
  destination: Place;
  createdAt: string;
  updatedAt: string;
  version: number;
}
