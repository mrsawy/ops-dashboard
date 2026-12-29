import { Global, Module } from '@nestjs/common';
import { LiveEventsGateway } from '@/core/realtime/live-events.gateway';
import { LiveEventsService } from '@/core/realtime/live-events.service';

@Global()
@Module({
  providers: [LiveEventsService, LiveEventsGateway],
  exports: [LiveEventsService, LiveEventsGateway],
})
export class RealtimeModule {}
