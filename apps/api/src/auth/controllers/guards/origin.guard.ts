import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { CsrfRejectedError } from '@/common/errors/common.errors';
import { EnvService } from '@/config/env.service';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];
export const isSafeMethod = (method: string) => SAFE_METHODS.includes(method);

/** Refuses changes that another site asks for. Covers login too, which has no CSRF token yet. */
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(private readonly env: EnvService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (isSafeMethod(request.method)) return true;
    if (request.headers.origin !== this.env.get('WEB_ORIGIN')) throw new CsrfRejectedError();
    return true;
  }
}
