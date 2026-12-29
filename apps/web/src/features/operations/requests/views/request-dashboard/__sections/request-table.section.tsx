import { useTable, type PaginationState, type SortingState } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { SortOrder, type RequestSortField, type ServiceRequest } from 'ops-shared';
import { useEffect, useMemo } from 'react';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui';
import { cn } from '@/shared/utils/class-names';
import { formatDateTime } from '@/shared/utils/format';
import { RequestStatusBadge } from '../../../components/request-status-badge';
import { useRequestListParams } from '../../../hooks/use-request-list-params.hook';
import { useRequestList } from '../../../hooks/use-request-list.hook';
import { RequestPagination } from '../__components/request-pagination';
import { requestColumns, requestTableFeatures } from '../__components/request-table-columns';

const NO_ROWS: ServiceRequest[] = [];
const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

export function RequestTableSection({ onOpen }: { onOpen: (id: string) => void }) {
  const { listParams, setListParams } = useRequestListParams();
  const { data, error, isFetching, isPlaceholderData, refetch } = useRequestList(listParams);
  const { sort, order, page, pageSize, search, status } = listParams;

  const sorting = useMemo<SortingState>(
    () => [{ id: sort, desc: order === SortOrder.Desc }],
    [sort, order],
  );
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: page - 1, pageSize }),
    [page, pageSize],
  );
  const table = useTable({
    features: requestTableFeatures,
    columns: requestColumns,
    data: data?.data ?? NO_ROWS,
    getRowId: (request) => request.id,
    rowCount: data?.meta.total ?? 0,
    state: { sorting, pagination },
    manualSorting: true,
    manualPagination: true,
    enableSortingRemoval: false,
    onSortingChange: (change) => {
      const [next] = typeof change === 'function' ? change(sorting) : change;
      if (!next) return;
      setListParams({
        sort: next.id as RequestSortField,
        order: next.desc ? SortOrder.Desc : SortOrder.Asc,
      });
    },
  });

  // Live changes can empty the last page of a filtered list while the user is on it.
  const lastPage = data?.meta.totalPages;
  useEffect(() => {
    if (!isPlaceholderData && lastPage && page > lastPage)
      setListParams({ page: lastPage }, 'replace');
  }, [isPlaceholderData, lastPage, page, setListParams]);

  if (error && !data) {
    return (
      <Card className="py-0">
        <ErrorState
          title="The requests could not be loaded"
          message={error.message}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </Card>
    );
  }

  const { rows } = table.getRowModel();
  return (
    <Card className="gap-0 overflow-hidden py-0">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b px-4 py-2 text-sm"
        >
          <span>These requests may be out of date. {error.message}</span>
          <Button variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {data && rows.length === 0 ? (
        <EmptyState title="No requests match">
          {(search || status) && (
            <Button
              variant="outline"
              onClick={() => setListParams({ search: undefined, status: undefined })}
            >
              Clear filters
            </Button>
          )}
        </EmptyState>
      ) : (
        <div
          aria-busy={!data || isPlaceholderData}
          className={cn(isPlaceholderData && 'opacity-60')}
        >
          <div className="hidden md:block">
            <Table aria-label="Requests">
              <TableHeader className="bg-muted">
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    {group.headers.map((header) => {
                      const direction = header.column.getIsSorted();
                      const Icon = !direction
                        ? ArrowUpDown
                        : direction === 'asc'
                          ? ArrowUp
                          : ArrowDown;
                      return (
                        <TableHead
                          key={header.id}
                          aria-sort={direction ? ARIA_SORT[direction] : undefined}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            className="-ml-1.5"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <table.FlexRender header={header} />
                            <Icon aria-hidden className={cn(!direction && 'opacity-40')} />
                          </Button>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {!data && <LoadingRows />}
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    onClick={() => onOpen(row.original.id)}
                  >
                    {row.getAllCells().map((cell, index) => (
                      <TableCell key={cell.id} className="px-3 py-2.5">
                        {index === 0 ? (
                          // The row opens with a click anywhere. This button is for the keyboard.
                          <button
                            type="button"
                            aria-label={`Open request ${row.original.id}`}
                            className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                          >
                            <table.FlexRender cell={cell} />
                          </button>
                        ) : (
                          <table.FlexRender cell={cell} />
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ul aria-label="Requests" className="divide-y md:hidden">
            {!data &&
              Array.from({ length: 5 }, (_, index) => (
                <li key={index} className="p-4">
                  <Skeleton className="h-14 w-full" />
                </li>
              ))}
            {rows.map(({ original: request }) => (
              <li key={request.id}>
                <button
                  type="button"
                  className="grid w-full gap-1 p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
                  onClick={() => onOpen(request.id)}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium">{request.id}</span>
                    <RequestStatusBadge status={request.status} />
                  </span>
                  <span className="text-sm">{request.customer}</span>
                  <span className="text-sm text-muted-foreground">
                    {request.provider?.name ?? 'Not assigned'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Created {formatDateTime(request.createdAt)}
                    <br />
                    Last update {formatDateTime(request.updatedAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {data && rows.length > 0 && (
        <RequestPagination
          meta={data.meta}
          onPageChange={(next) => setListParams({ page: next })}
          onPageSizeChange={(size) => setListParams({ pageSize: size })}
        />
      )}
    </Card>
  );
}

function LoadingRows() {
  return Array.from({ length: 10 }, (_, row) => (
    <TableRow key={row}>
      {requestColumns.map((_column, cell) => (
        <TableCell key={cell} className="px-3 py-2.5">
          <Skeleton className="h-5 w-full" />
        </TableCell>
      ))}
    </TableRow>
  ));
}
