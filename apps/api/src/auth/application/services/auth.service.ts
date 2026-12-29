import { Injectable } from '@nestjs/common';
import { ErrorCode, type Session, type SessionUser } from 'ops-shared';
import { AppError } from '@/common/errors/app.error';
import type { Caller } from '@/common/http/access.decorator';
import { SessionTokenService } from '@/core/session/session-token.service';
import { UsersService } from '@/users/application/services/users.service';

export class InvalidCredentialsError extends AppError {
  constructor() {
    super(ErrorCode.InvalidCredentials, 401, 'The email or password is not right.');
  }
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly tokens: SessionTokenService,
  ) {}

  async login(email: string, password: string): Promise<{ jwt: string; session: Session }> {
    const user = await this.users.checkPassword(email, password);
    if (!user) throw new InvalidCredentialsError();
    const { jwt, token } = await this.tokens.issue(user.id);
    return { jwt, session: this.describe(user, token.tokenId, token.expiresAt) };
  }

  /** The role is read from the user, not the token, so a changed role counts at once. */
  async authenticate(jwt: string | undefined): Promise<Caller | null> {
    const token = await this.tokens.verify(jwt);
    const user = token && this.users.findById(token.userId);
    return token && user ? { user, tokenId: token.tokenId, expiresAt: token.expiresAt } : null;
  }

  describe(user: SessionUser, tokenId: string, expiresAt: Date): Session {
    return {
      user,
      csrfToken: this.tokens.csrfTokenFor(tokenId),
      expiresAt: expiresAt.toISOString(),
    };
  }

  logout({ tokenId, expiresAt }: Caller): void {
    this.tokens.revoke(tokenId, expiresAt);
  }
}
