'use client';

import { useUrlParams } from '@/shared/hooks/use-url-params.hook';
import { RequestDetailsSheet } from './__components/request-details-sheet';
import { RequestFiltersSection } from './__sections/request-filters.section';
import { RequestSummarySection } from './__sections/request-summary.section';
import { RequestTableSection } from './__sections/request-table.section';

export function RequestDashboardView() {
  const { params, update } = useUrlParams();
  return (
    <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
      <RequestSummarySection />
      <RequestFiltersSection />
      <RequestTableSection onOpen={(request) => update({ request })} />
      <RequestDetailsSheet
        id={params.get('request')}
        onClose={() => update({ request: undefined })}
      />
    </div>
  );
}
