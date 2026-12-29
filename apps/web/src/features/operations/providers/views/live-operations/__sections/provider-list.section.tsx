import { TriangleAlert } from 'lucide-react';
import type { Provider } from 'ops-shared';
import { Badge } from '@/shared/ui';
import { cn } from '@/shared/utils/class-names';
import { formatAge, formatCoordinates } from '@/shared/utils/format';
import { PROVIDER_STATUS_LABELS, isLocationStale } from '../../../utils/provider-status';

interface ProviderListSectionProps {
  providers: Provider[];
  now: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Everything the map shows, as text. */
export function ProviderListSection({
  providers,
  now,
  selectedId,
  onSelect,
}: ProviderListSectionProps) {
  return (
    <ul aria-label="Providers" className="divide-y overflow-y-auto">
      {providers.map((provider) => {
        const { id, name, status, location, locationUpdatedAt } = provider;
        const isSelected = id === selectedId;
        const isStale = isLocationStale(provider, now);
        return (
          <li key={id} data-testid={`provider-${id}`}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(id)}
              className={cn(
                'grid w-full gap-1 px-4 py-3 text-left text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground',
                isSelected && 'bg-accent',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-medium">{name}</span>
                <Badge variant="outline">{PROVIDER_STATUS_LABELS[status]}</Badge>
              </span>
              <span
                data-testid="provider-location"
                className="font-mono text-xs text-muted-foreground"
              >
                {formatCoordinates(location)}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                {isStale && (
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <TriangleAlert aria-hidden className="size-3" />
                    Stale ·
                  </span>
                )}
                {formatAge(locationUpdatedAt, now)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
