import { RequestStatus, type RequestSummary } from 'ops-shared';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui';
import { formatNumber } from '@/shared/utils/format';
import { STATUS_STYLES } from '../../../components/request-status-badge';
import { STATUS_LABELS } from '../../../utils/request-status-labels';

/** Each status as its share of all requests. The cards above give the same numbers as text. */
export function StatusBreakdown({ summary }: { summary: RequestSummary }) {
  const total = Object.values(summary).reduce((sum, count) => sum + count, 0);
  if (total === 0) return null;
  const shares = Object.values(RequestStatus).map((status) => {
    const percent = Math.round((summary[status] / total) * 100);
    return {
      status,
      count: summary[status],
      percent: percent === 0 && summary[status] ? '<1' : percent,
    };
  });
  return (
    <figure className="grid gap-3 rounded-xl border bg-card p-4 sm:px-6">
      <figcaption className="text-sm text-muted-foreground">
        Share of {formatNumber(total)} requests
      </figcaption>
      <div className="flex h-3 gap-0.5">
        {shares
          .filter(({ count }) => count > 0)
          .map(({ status, count, percent }) => (
            <Tooltip key={status}>
              <TooltipTrigger asChild>
                {/* The padding makes the target taller than the bar itself. */}
                <div className="-my-2 min-w-1 py-2" style={{ flexGrow: count, flexBasis: 0 }}>
                  <div className={`h-3 rounded-xs ${STATUS_STYLES[status].fill}`} />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {STATUS_LABELS[status]}: {formatNumber(count)} ({percent}%)
              </TooltipContent>
            </Tooltip>
          ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {shares.map(({ status, percent }) => (
          <li key={status} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 rounded-xs ${STATUS_STYLES[status].fill}`} />
            {STATUS_LABELS[status]}
            <span className="text-muted-foreground tabular-nums">{percent}%</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
