import { Module } from '@nestjs/common';
import { ProvidersModule } from '@/providers/providers.module';
import { RequestsModule } from '@/requests/requests.module';
import { SimulatorService } from '@/simulator/application/services/simulator.service';
import { SimulatorController } from '@/simulator/controllers/http/simulator.controller';

@Module({
  imports: [ProvidersModule, RequestsModule],
  controllers: [SimulatorController],
  providers: [SimulatorService],
  exports: [SimulatorService],
})
export class SimulatorModule {}
