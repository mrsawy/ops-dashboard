import type { SessionUser } from 'ops-shared';

export interface UserAccount extends SessionUser {
  passwordHash: string;
}
