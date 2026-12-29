import { Ban, CircleCheck, Clock, Truck, type LucideIcon } from 'lucide-react';
import { RequestStatus } from 'ops-shared';
import { Badge } from '@/shared/ui';
import { STATUS_LABELS } from '../utils/request-status-labels';

export const STATUS_STYLES: Record<RequestStatus, { icon: LucideIcon; ink: string; fill: string }> =
  {
    [RequestStatus.Pending]: { icon: Clock, ink: 'text-status-pending', fill: 'bg-status-pending' },
    [RequestStatus.Accepted]: {
      icon: Truck,
      ink: 'text-status-accepted',
      fill: 'bg-status-accepted',
    },
    [RequestStatus.Completed]: {
      icon: CircleCheck,
      ink: 'text-status-completed',
      fill: 'bg-status-completed',
    },
    [RequestStatus.Cancelled]: {
      icon: Ban,
      ink: 'text-status-cancelled',
      fill: 'bg-status-cancelled',
    },
  };

/** The colour is on the icon only, so the text keeps its full contrast. */
export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const { icon: Icon, ink } = STATUS_STYLES[status];
  return (
    <Badge variant="outline">
      <Icon aria-hidden className={ink} />
      {STATUS_LABELS[status]}
    </Badge>
  );
}
