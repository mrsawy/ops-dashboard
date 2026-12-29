import { Download, Search } from 'lucide-react';
import { MAX_REQUEST_SEARCH_LENGTH, RequestStatus } from 'ops-shared';
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui';
import { useExportRequests } from '../../../hooks/use-export-requests.hook';
import { useRequestListParams } from '../../../hooks/use-request-list-params.hook';
import { STATUS_LABELS } from '../../../utils/request-status-labels';

const SEARCH_DELAY_MS = 300;
const ALL = 'all';

export function RequestFiltersSection() {
  const { listParams, setListParams } = useRequestListParams();
  const exporting = useExportRequests();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchField
        value={listParams.search ?? ''}
        onSearch={(search) => setListParams({ search }, 'replace')}
      />
      <Select
        value={listParams.status ?? ALL}
        onValueChange={(value) =>
          setListParams({ status: value === ALL ? undefined : (value as RequestStatus) })
        }
      >
        <SelectTrigger aria-label="Filter by status" className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All statuses</SelectItem>
          {Object.values(RequestStatus).map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_LABELS[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        className="sm:ml-auto"
        disabled={exporting.isPending}
        onClick={() => exporting.mutate(listParams)}
      >
        <Download aria-hidden />
        {exporting.isPending ? 'Exporting…' : 'Export CSV'}
      </Button>
    </div>
  );
}

/** Searches shortly after the last key, not on every one. */
function SearchField({ value, onSearch }: { value: string; onSearch: (value: string) => void }) {
  const [text, setText] = useState(value);
  const [lastValue, setLastValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // The address changed by itself: "Clear filters", or the browser's back button.
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== text.trim()) setText(value);
  }

  return (
    <div className="relative w-full sm:max-w-xs">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label="Search by request ID, customer or provider"
        placeholder="Search ID, customer, provider"
        className="pl-9"
        maxLength={MAX_REQUEST_SEARCH_LENGTH}
        value={text}
        onChange={({ target }) => {
          setText(target.value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(target.value.trim()), SEARCH_DELAY_MS);
        }}
      />
    </div>
  );
}
