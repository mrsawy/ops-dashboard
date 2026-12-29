import { RequestStatus, type Place, type ServiceRequestDetails } from 'ops-shared';
import type { ReactNode } from 'react';
import { useCanCancelRequests } from '@/shared/access';
import {
  ErrorState,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from '@/shared/ui';
import { formatCoordinates, formatDateTime } from '@/shared/utils/format';
import { RequestStatusBadge } from '../../../components/request-status-badge';
import { useRequestDetails } from '../../../hooks/use-request-details.hook';
import { CancelRequestDialog } from './cancel-request-dialog';

interface RequestDetailsSheetProps {
  id: string | null;
  onClose: () => void;
}

export function RequestDetailsSheet({ id, onClose }: RequestDetailsSheetProps) {
  return (
    <Sheet open={id !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Request {id}</SheetTitle>
          <SheetDescription>Status, places and times of this request.</SheetDescription>
        </SheetHeader>
        {id && <RequestDetails id={id} />}
      </SheetContent>
    </Sheet>
  );
}

function RequestDetails({ id }: { id: string }) {
  const { data: request, error, isFetching, refetch } = useRequestDetails(id);
  const canCancel = useCanCancelRequests();
  if (error && !request) {
    return error.status === 404 ? (
      <ErrorState title="This request does not exist" message={error.message} />
    ) : (
      <ErrorState
        title="The request could not be loaded"
        message={error.message}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }
  if (!request) {
    return (
      <div role="status" aria-label="Loading the request" className="grid gap-4 px-4">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }
  return (
    <>
      <RequestFacts request={request} />
      {canCancel && request.status === RequestStatus.Pending && (
        <SheetFooter>
          <CancelRequestDialog id={request.id} customer={request.customer} />
        </SheetFooter>
      )}
    </>
  );
}

function RequestFacts({ request }: { request: ServiceRequestDetails }) {
  return (
    <dl className="grid gap-4 px-4 text-sm">
      <Fact label="Status">
        {/* Read out when it changes while the request is open. */}
        <span aria-live="polite" data-testid="request-status">
          <RequestStatusBadge status={request.status} />
        </span>
      </Fact>
      <Fact label="Customer">{request.customer}</Fact>
      <Fact label="Assigned provider">
        {request.provider ? `${request.provider.name} (${request.provider.id})` : 'Not assigned'}
      </Fact>
      <Fact label="Pickup">
        <PlaceText place={request.pickup} />
      </Fact>
      <Fact label="Destination">
        <PlaceText place={request.destination} />
      </Fact>
      <Fact label="Created">{formatDateTime(request.createdAt)}</Fact>
      <Fact label="Last update">{formatDateTime(request.updatedAt)}</Fact>
    </dl>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function PlaceText({ place }: { place: Place }) {
  return (
    <>
      {place.label}
      <span className="block font-mono text-xs font-normal text-muted-foreground">
        {formatCoordinates(place)}
      </span>
    </>
  );
}
