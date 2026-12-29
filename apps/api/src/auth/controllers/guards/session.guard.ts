import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '@/auth/application/services/auth.service';
import { isSafeMethod } from '@/auth/controllers/guards/origin.guard';
import { CsrfRejectedError, UnauthenticatedError } from '@/common/errors/common.errors';
import { IS_PUBLIC, type RequestWithCaller } from '@/common/http/access.decorator';
import { readSessionCookie } from '@/core/session/session-cookie.util';
import { SessionTokenService } from '@/core/session/session-token.service';

/** Needs a valid session on every route that is not public, and its CSRF token on every change. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
    private readonly tokens: SessionTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) return true;
    const request = context.switchToHttp().getRequest<RequestWithCaller>();
    const caller = await this.auth.authenticate(readSessionCookie(request.headers.cookie));
    if (!caller) throw new UnauthenticatedError();
    if (
      !isSafeMethod(request.method) &&
      !this.tokens.isCsrfTokenValid(caller.tokenId, request.header('x-csrf-token'))
    ) {
      throw new CsrfRejectedError();
    }
    request.caller = caller;
    return true;
  }
}
