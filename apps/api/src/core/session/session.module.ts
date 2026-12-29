import { Global, Module } from '@nestjs/common';
import { SessionTokenService } from '@/core/session/session-token.service';

@Global()
@Module({ providers: [SessionTokenService], exports: [SessionTokenService] })
export class SessionModule {}
