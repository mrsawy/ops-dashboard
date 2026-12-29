import type { UserRole } from '../enums/user-role.enum.js';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

/** Answer of `POST /auth/login` and `GET /auth/me`. The session token itself is only in the cookie. */
export interface Session {
  user: SessionUser;
  /** Sent back in the `X-CSRF-Token` header of every change. */
  csrfToken: string;
  /** ISO time at which the session ends. */
  expiresAt: string;
}
