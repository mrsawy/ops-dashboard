import { Injectable } from '@nestjs/common';
import {
  RequestSortField,
  RequestStatus,
  SortOrder,
  type RequestSummary,
  type ServiceRequest,
  type ServiceRequestDetails,
} from 'ops-shared';
import type { FilterRequestsDto, ListRequestsDto } from 'ops-shared/dto';
import { PageResult } from '@/common/http/page-result';
import { RequestNotFoundError } from '@/requests/domain/errors/request.errors';
import { ServiceRequestMapper } from '@/requests/mappers/service-request.mapper';
import { RequestRepository } from '@/requests/persistence/repositories/request.repository';

const sortValueOf = (request: ServiceRequest, field: RequestSortField): string =>
  field === RequestSortField.Provider ? (request.provider?.name ?? '') : request[field];

@Injectable()
export class RequestQueriesService {
  constructor(
    private readonly requests: RequestRepository,
    private readonly mapper: ServiceRequestMapper,
  ) {}

  list(query: ListRequestsDto): PageResult<ServiceRequest> {
    return PageResult.of(this.findMatching(query), query.page, query.pageSize);
  }

  findMatching({ search, status, sort, order }: FilterRequestsDto): ServiceRequest[] {
    const term = search?.trim().toLowerCase();
    const direction = order === SortOrder.Asc ? 1 : -1;
    return this.requests
      .findAll()
      .filter((record) => !status || record.status === status)
      .map((record) => this.mapper.toListItem(record))
      .filter(
        ({ id, customer, provider }) =>
          !term ||
          [id, customer, provider?.name].some((text) => text?.toLowerCase().includes(term)),
      )
      .sort(
        (a, b) =>
          direction * sortValueOf(a, sort).localeCompare(sortValueOf(b, sort), 'en') ||
          // Equal values keep one fixed order, so no row is on two pages or on none.
          a.id.localeCompare(b.id, 'en'),
      );
  }

  summarize(): RequestSummary {
    const summary: RequestSummary = {
      [RequestStatus.Pending]: 0,
      [RequestStatus.Accepted]: 0,
      [RequestStatus.Completed]: 0,
      [RequestStatus.Cancelled]: 0,
    };
    for (const { status } of this.requests.findAll()) summary[status] += 1;
    return summary;
  }

  getDetails(id: string): ServiceRequestDetails {
    const record = this.requests.findById(id);
    if (!record) throw new RequestNotFoundError(id);
    return this.mapper.toDetails(record);
  }
}
