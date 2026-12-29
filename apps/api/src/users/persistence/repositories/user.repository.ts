import { randomBytes, scryptSync } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { UserAccount } from '@/users/domain/types/user-account.type';
import { SEED_USERS } from '@/users/persistence/seed/users.seed';

const hash = (password: string): string => {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`;
};

@Injectable()
export class UserRepository {
  private readonly users: UserAccount[] = SEED_USERS.map(({ password, ...user }) => ({
    ...user,
    passwordHash: hash(password),
  }));

  findById(id: string): UserAccount | undefined {
    return this.users.find((user) => user.id === id);
  }

  findByEmail(email: string): UserAccount | undefined {
    return this.users.find((user) => user.email === email.trim().toLowerCase());
  }
}
