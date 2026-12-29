import { RequestStatus } from 'ops-shared';

const NEXT: Record<RequestStatus, readonly RequestStatus[]> = {
  [RequestStatus.Pending]: [RequestStatus.Accepted, RequestStatus.Cancelled],
  [RequestStatus.Accepted]: [RequestStatus.Completed, RequestStatus.Cancelled],
  [RequestStatus.Completed]: [],
  [RequestStatus.Cancelled]: [],
};

export const canMove = (from: RequestStatus, to: RequestStatus) => NEXT[from].includes(to);

/** People may only cancel what nobody has accepted yet. */
export const canBeCancelledByAdmin = (status: RequestStatus) => status === RequestStatus.Pending;
