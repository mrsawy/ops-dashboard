import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { SessionUser, UserRole } from 'ops-shared';

/** The signed-in person and the token they came with, set by the session guard. */
export interface Caller {
  user: SessionUser;
  tokenId: string;
  expiresAt: Date;
}

export type RequestWithCaller = Request & { caller?: Caller };

export const IS_PUBLIC = 'isPublic';
export const REQUIRED_ROLE = 'requiredRole';

/** Reachable without a session. Every other route needs one. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const RequireRole = (role: UserRole) => SetMetadata(REQUIRED_ROLE, role);

export const CurrentCaller = createParamDecorator((_: unknown, context: ExecutionContext) => {
  return context.switchToHttp().getRequest<RequestWithCaller>().caller;
});
