'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useNow } from '@/shared/hooks/use-now.hook';
import { Card, EmptyState, ErrorState, Skeleton } from '@/shared/ui';
import { useProviderList } from '../../hooks/use-provider-list.hook';
import { isLocationStale } from '../../utils/provider-status';
import { ProviderListSection } from './__sections/provider-list.section';

// Leaflet needs a browser, and only this page needs Leaflet.
const ProviderMap = dynamic(() => import('../../components/provider-map'), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-none" />,
});

export function LiveOperationsView() {
  const { data: providers, error, isFetching, refetch } = useProviderList();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const now = useNow(1_000);

  if (error && !providers) {
    return (
      <div className="p-4 md:p-6">
        <Card>
          <ErrorState
            title="The providers could not be loaded"
            message={error.message}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </Card>
      </div>
    );
  }
  const staleCount = providers?.filter((provider) => isLocationStale(provider, now)).length ?? 0;
  return (
    <div className="grid flex-1 gap-4 p-4 md:p-6 lg:grid-cols-[1fr_22rem]">
      <Card
        role="region"
        aria-label="Map of providers"
        className="h-[55svh] overflow-hidden py-0 lg:h-[calc(100svh-9rem)]"
      >
        {providers ? (
          <ProviderMap
            providers={providers}
            now={now}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        ) : (
          <Skeleton className="size-full rounded-none" />
        )}
      </Card>
      <Card className="gap-0 overflow-hidden py-0 lg:h-[calc(100svh-9rem)]">
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold">Providers</h2>
          <p className="text-sm text-muted-foreground">
            {providers
              ? `${providers.length} in total, ${staleCount} with a stale location`
              : 'Loading…'}
          </p>
        </div>
        {!providers && (
          <div className="grid gap-3 p-4">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        )}
        {providers?.length === 0 && <EmptyState title="There are no providers yet" />}
        {providers && providers.length > 0 && (
          <ProviderListSection
            providers={providers}
            now={now}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        )}
      </Card>
    </div>
  );
}
