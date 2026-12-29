import { Injectable } from '@nestjs/common';
import type { Coordinates, Provider, ProviderStatus } from 'ops-shared';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import { ProviderRepository } from '@/providers/persistence/repositories/provider.repository';

@Injectable()
export class ProvidersService {
  constructor(
    private readonly providers: ProviderRepository,
    private readonly events: LiveEventsService,
  ) {}

  list(): Provider[] {
    return this.providers.findAll();
  }

  nameOf(id: string): string {
    return this.providers.findById(id)?.name ?? id;
  }

  setStatus(id: string, status: ProviderStatus): void {
    this.change(id, () => ({ status }));
  }

  reportLocation(id: string, location: Coordinates): void {
    this.change(id, (now) => ({ location, locationUpdatedAt: now }));
  }

  /** The only way a provider changes: one step up in version, and one event. */
  private change(id: string, changesAt: (now: string) => Partial<Provider>): void {
    const current = this.providers.findById(id);
    if (!current) return;
    const now = new Date().toISOString();
    const next: Provider = { ...current, ...changesAt(now), version: current.version + 1 };
    this.providers.save(next);
    const { status, location, locationUpdatedAt, version } = next;
    this.events.publish({
      type: 'provider.updated',
      entityId: id,
      version,
      occurredAt: now,
      changes: { status, location, locationUpdatedAt },
    });
  }
}
