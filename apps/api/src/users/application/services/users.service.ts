import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Injectable } from '@nestjs/common';
import type { SessionUser } from 'ops-shared';
import type { UserAccount } from '@/users/domain/types/user-account.type';
import { UserRepository } from '@/users/persistence/repositories/user.repository';

const scryptAsync = promisify<string, Buffer, number, Buffer>(scrypt);
const UNKNOWN_USER_HASH = `${randomBytes(16).toString('hex')}:${randomBytes(64).toString('hex')}`;

const withoutHash = ({ id, name, email, role }: UserAccount): SessionUser => ({
  id,
  name,
  email,
  role,
});

@Injectable()
export class UsersService {
  constructor(private readonly users: UserRepository) {}

  findById(id: string): SessionUser | null {
    const account = this.users.findById(id);
    return account ? withoutHash(account) : null;
  }

  async checkPassword(email: string, password: string): Promise<SessionUser | null> {
    const account = this.users.findByEmail(email);
    // An unknown address does the same work, so timing does not tell which addresses exist.
    const [salt = '', key = ''] = (account?.passwordHash ?? UNKNOWN_USER_HASH).split(':');
    const derived = await scryptAsync(password, Buffer.from(salt, 'hex'), 64);
    const isRight = timingSafeEqual(derived, Buffer.from(key, 'hex'));
    return account && isRight ? withoutHash(account) : null;
  }
}
