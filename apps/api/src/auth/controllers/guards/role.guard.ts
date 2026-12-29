import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from 'ops-shared';
import { ForbiddenError } from '@/common/errors/common.errors';
import { REQUIRED_ROLE, type RequestWithCaller } from '@/common/http/access.decorator';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole | undefined>(REQUIRED_ROLE, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;
    const { caller } = context.switchToHttp().getRequest<RequestWithCaller>();
    if (caller?.user.role !== required) throw new ForbiddenError();
    return true;
  }
}
