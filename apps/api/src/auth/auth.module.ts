import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthService } from '@/auth/application/services/auth.service';
import { OriginGuard } from '@/auth/controllers/guards/origin.guard';
import { RoleGuard } from '@/auth/controllers/guards/role.guard';
import { SessionGuard } from '@/auth/controllers/guards/session.guard';
import { AuthController } from '@/auth/controllers/http/auth.controller';
import { UsersModule } from '@/users/users.module';

/** The guards cover the whole API and run in this order. */
@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RoleGuard },
  ],
})
export class AuthModule {}
