import { Injectable } from '@nestjs/common';
import type { ServiceRequest, ServiceRequestDetails } from 'ops-shared';
import { ProvidersService } from '@/providers/application/services/providers.service';
import type { RequestRecord } from '@/requests/domain/types/request-record.type';

@Injectable()
export class ServiceRequestMapper {
  constructor(private readonly providers: ProvidersService) {}

  toListItem(record: RequestRecord): ServiceRequest {
    const { id, customer, providerId, status, createdAt, updatedAt, version } = record;
    const provider = providerId
      ? { id: providerId, name: this.providers.nameOf(providerId) }
      : null;
    return { id, customer, provider, status, createdAt, updatedAt, version };
  }

  toDetails(record: RequestRecord): ServiceRequestDetails {
    const { pickup, destination } = record;
    return { ...this.toListItem(record), pickup, destination };
  }
}
