import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table';
import { RequestSortField, type ServiceRequest } from 'ops-shared';
import { formatDateTime } from '@/shared/utils/format';
import { RequestStatusBadge } from '../../../components/request-status-badge';

/** The API sorts and pages. The table only keeps track of how. */
export const requestTableFeatures = tableFeatures({ rowSortingFeature, rowPaginationFeature });

const helper = createColumnHelper<typeof requestTableFeatures, ServiceRequest>();

// Each column ID is the name of the API's sort field.
export const requestColumns = helper.columns([
  helper.accessor('id', {
    id: RequestSortField.Id,
    header: 'Request',
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  helper.accessor('customer', { id: RequestSortField.Customer, header: 'Customer' }),
  helper.accessor((request) => request.provider?.name, {
    id: RequestSortField.Provider,
    header: 'Provider',
    cell: ({ getValue }) =>
      getValue() ?? <span className="text-muted-foreground">Not assigned</span>,
  }),
  helper.accessor('status', {
    id: RequestSortField.Status,
    header: 'Status',
    cell: ({ getValue }) => <RequestStatusBadge status={getValue()} />,
  }),
  helper.accessor('createdAt', {
    id: RequestSortField.CreatedAt,
    header: 'Created',
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  helper.accessor('updatedAt', {
    id: RequestSortField.UpdatedAt,
    header: 'Last update',
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
]);
