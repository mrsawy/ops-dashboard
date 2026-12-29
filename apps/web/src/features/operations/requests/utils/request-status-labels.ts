import { RequestStatus } from 'ops-shared';

export const STATUS_LABELS: Record<RequestStatus, string> = {
  [RequestStatus.Pending]: 'Pending',
  [RequestStatus.Accepted]: 'Accepted',
  [RequestStatus.Completed]: 'Completed',
  [RequestStatus.Cancelled]: 'Cancelled',
};
