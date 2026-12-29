import { Module } from '@nestjs/common';
import { ProvidersModule } from '@/providers/providers.module';
import { ExportRequestsService } from '@/requests/application/services/export-requests.service';
import { RequestQueriesService } from '@/requests/application/services/request-queries.service';
import { RequestTransitionsService } from '@/requests/application/services/request-transitions.service';
import { RequestsController } from '@/requests/controllers/http/requests.controller';
import { ServiceRequestMapper } from '@/requests/mappers/service-request.mapper';
import { RequestRepository } from '@/requests/persistence/repositories/request.repository';

@Module({
  imports: [ProvidersModule],
  controllers: [RequestsController],
  providers: [
    RequestRepository,
    ServiceRequestMapper,
    RequestQueriesService,
    RequestTransitionsService,
    ExportRequestsService,
  ],
  exports: [RequestQueriesService, RequestTransitionsService, RequestRepository],
})
export class RequestsModule {}
