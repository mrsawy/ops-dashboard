import { RequestStatus, type RequestSummary } from 'ops-shared';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  Skeleton,
} from '@/shared/ui';
import { formatNumber } from '@/shared/utils/format';
import { STATUS_STYLES } from '../../../components/request-status-badge';
import { useRequestSummary } from '../../../hooks/use-request-summary.hook';
import { STATUS_LABELS } from '../../../utils/request-status-labels';
import { StatusBreakdown } from '../__components/status-breakdown';

const STATUSES = Object.values(RequestStatus);

export function RequestSummarySection() {
  const { data, error, isFetching, refetch } = useRequestSummary();
  if (error && !data) {
    return (
      <Card>
        <ErrorState
          title="The counts could not be loaded"
          message={error.message}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </Card>
    );
  }
  return (
    <section aria-label="Requests by status" className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STATUSES.map((status) => (
          <StatusCard key={status} status={status} summary={data} />
        ))}
      </div>
      {data && <StatusBreakdown summary={data} />}
    </section>
  );
}

function StatusCard({ status, summary }: { status: RequestStatus; summary?: RequestSummary }) {
  const { icon: Icon, ink } = STATUS_STYLES[status];
  return (
    <Card className="bg-gradient-to-t from-primary/5 to-card py-4 shadow-xs sm:py-6 dark:bg-card">
      <CardHeader className="px-4 sm:px-6">
        <CardDescription>{STATUS_LABELS[status]}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
          {summary ? (
            <span data-testid={`count-${status}`}>{formatNumber(summary[status])}</span>
          ) : (
            <Skeleton className="h-9 w-20" />
          )}
        </CardTitle>
        <CardAction>
          <Icon aria-hidden className={`size-5 ${ink}`} />
        </CardAction>
      </CardHeader>
    </Card>
  );
}
