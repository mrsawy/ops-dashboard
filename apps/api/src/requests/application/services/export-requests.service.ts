import { Injectable } from '@nestjs/common';
import type { ServiceRequest } from 'ops-shared';
import type { FilterRequestsDto } from 'ops-shared/dto';
import { RequestQueriesService } from '@/requests/application/services/request-queries.service';

const COLUMNS: [string, (request: ServiceRequest) => string][] = [
  ['Request ID', ({ id }) => id],
  ['Customer', ({ customer }) => customer],
  ['Provider', ({ provider }) => provider?.name ?? ''],
  ['Status', ({ status }) => status],
  ['Created at', ({ createdAt }) => createdAt],
  ['Updated at', ({ updatedAt }) => updatedAt],
];

/** Quotes the value, and stops a spreadsheet from running one that looks like a formula. */
export function toCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

@Injectable()
export class ExportRequestsService {
  constructor(private readonly queries: RequestQueriesService) {}

  toCsv(filter: FilterRequestsDto): string {
    const rows = this.queries
      .findMatching(filter)
      .map((request) => COLUMNS.map(([, read]) => read(request)));
    return [COLUMNS.map(([title]) => title), ...rows]
      .map((cells) => cells.map(toCsvCell).join(','))
      .join('\r\n');
  }
}
