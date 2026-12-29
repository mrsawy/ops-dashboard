import { Injectable } from '@nestjs/common';
import { ProviderStatus, RequestStatus, type ServiceRequestDetails } from 'ops-shared';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import { ProvidersService } from '@/providers/application/services/providers.service';
import {
  InvalidTransitionError,
  RequestNotFoundError,
  RequestNotPendingError,
} from '@/requests/domain/errors/request.errors';
import {
  canBeCancelledByAdmin,
  canMove,
} from '@/requests/domain/policies/request-transition.policy';
import type { RequestRecord } from '@/requests/domain/types/request-record.type';
import { ServiceRequestMapper } from '@/requests/mappers/service-request.mapper';
import { RequestRepository } from '@/requests/persistence/repositories/request.repository';

/** Every status change, by a person or by the simulator, goes through this service. */
@Injectable()
export class RequestTransitionsService {
  constructor(
    private readonly requests: RequestRepository,
    private readonly providers: ProvidersService,
    private readonly mapper: ServiceRequestMapper,
    private readonly events: LiveEventsService,
  ) {}

  cancel(id: string): ServiceRequestDetails {
    const { status } = this.find(id);
    if (!canBeCancelledByAdmin(status)) throw new RequestNotPendingError(id, status);
    return this.moveTo(id, RequestStatus.Cancelled);
  }

  accept(id: string, providerId: string): ServiceRequestDetails {
    return this.moveTo(id, RequestStatus.Accepted, providerId);
  }

  moveTo(id: string, status: RequestStatus, providerId?: string): ServiceRequestDetails {
    const current = this.find(id);
    if (!canMove(current.status, status)) throw new InvalidTransitionError(current.status, status);
    const now = new Date().toISOString();
    const next: RequestRecord = {
      ...current,
      status,
      providerId: providerId ?? current.providerId,
      updatedAt: now,
      version: current.version + 1,
    };
    this.requests.save(next);
    const details = this.mapper.toDetails(next);
    this.events.publish({
      type: 'request.updated',
      entityId: id,
      version: next.version,
      occurredAt: now,
      changes: { status, provider: details.provider, updatedAt: now },
    });
    this.updateProvider(next);
    return details;
  }

  private find(id: string): RequestRecord {
    const record = this.requests.findById(id);
    if (!record) throw new RequestNotFoundError(id);
    return record;
  }

  private updateProvider({ providerId, status }: RequestRecord): void {
    if (!providerId) return;
    this.providers.setStatus(
      providerId,
      status === RequestStatus.Accepted ? ProviderStatus.OnJob : ProviderStatus.Available,
    );
  }
}
