import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import type { Session } from 'ops-shared';
import { LoginDto } from 'ops-shared/dto';
import { AuthService } from '@/auth/application/services/auth.service';
import { CurrentCaller, Public, type Caller } from '@/common/http/access.decorator';
import { EnvService } from '@/config/env.service';
import { SESSION_COOKIE } from '@/core/session/session-cookie.util';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly env: EnvService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() { email, password }: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Session> {
    const { jwt, session } = await this.auth.login(email, password);
    response.cookie(SESSION_COOKIE, jwt, {
      ...this.cookieOptions(),
      expires: new Date(session.expiresAt),
    });
    return session;
  }

  @Get('me')
  me(@CurrentCaller() { user, tokenId, expiresAt }: Caller): Session {
    return this.auth.describe(user, tokenId, expiresAt);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@CurrentCaller() caller: Caller, @Res({ passthrough: true }) response: Response): void {
    this.auth.logout(caller);
    response.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.get('COOKIE_SECURE'),
      domain: this.env.get('COOKIE_DOMAIN'),
      path: '/',
    };
  }
}
