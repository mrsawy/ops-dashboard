import { Module } from '@nestjs/common';
import { AuthModule } from '@/auth/auth.module';
import { ConfigModule } from '@/config/config.module';
import { RealtimeModule } from '@/core/realtime/realtime.module';
import { SessionModule } from '@/core/session/session.module';
import { HealthController } from '@/health/health.controller';
import { ProvidersModule } from '@/providers/providers.module';
import { RequestsModule } from '@/requests/requests.module';
import { SimulatorModule } from '@/simulator/simulator.module';

@Module({
  imports: [
    ConfigModule,
    SessionModule,
    RealtimeModule,
    AuthModule,
    ProvidersModule,
    RequestsModule,
    SimulatorModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
