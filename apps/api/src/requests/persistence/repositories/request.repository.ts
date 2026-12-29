import { Injectable } from '@nestjs/common';
import { EnvService } from '@/config/env.service';
import type { RequestRecord } from '@/requests/domain/types/request-record.type';
import { seedRequests } from '@/requests/persistence/seed/requests.seed';

@Injectable()
export class RequestRepository {
  private readonly requests = new Map<string, RequestRecord>();

  constructor(private readonly env: EnvService) {
    this.reset();
  }

  reset(): void {
    this.requests.clear();
    for (const request of seedRequests(this.env.get('SIMULATOR_SEED'), Date.now())) {
      this.requests.set(request.id, request);
    }
  }

  findAll(): RequestRecord[] {
    return [...this.requests.values()];
  }

  findById(id: string): RequestRecord | undefined {
    return this.requests.get(id);
  }

  save(request: RequestRecord): void {
    this.requests.set(request.id, request);
  }
}
