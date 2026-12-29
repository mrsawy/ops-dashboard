import { Module } from '@nestjs/common';
import { ProvidersService } from '@/providers/application/services/providers.service';
import { ProvidersController } from '@/providers/controllers/http/providers.controller';
import { ProviderRepository } from '@/providers/persistence/repositories/provider.repository';

@Module({
  controllers: [ProvidersController],
  providers: [ProviderRepository, ProvidersService],
  exports: [ProvidersService, ProviderRepository],
})
export class ProvidersModule {}
