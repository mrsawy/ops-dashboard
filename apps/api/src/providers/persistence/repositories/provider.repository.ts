import { Injectable } from '@nestjs/common';
import type { Provider } from 'ops-shared';
import { EnvService } from '@/config/env.service';
import { seedProviders } from '@/providers/persistence/seed/providers.seed';

@Injectable()
export class ProviderRepository {
  private readonly providers = new Map<string, Provider>();

  constructor(private readonly env: EnvService) {
    this.reset();
  }

  reset(): void {
    this.providers.clear();
    for (const provider of seedProviders(this.env.get('SIMULATOR_SEED'), Date.now())) {
      this.providers.set(provider.id, provider);
    }
  }

  findAll(): Provider[] {
    return [...this.providers.values()];
  }

  findById(id: string): Provider | undefined {
    return this.providers.get(id);
  }

  save(provider: Provider): void {
    this.providers.set(provider.id, provider);
  }
}
