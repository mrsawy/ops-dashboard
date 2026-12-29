import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { SignJWT, jwtVerify } from 'jose';
import { Subject } from 'rxjs';
import { EnvService } from '@/config/env.service';

export interface SessionToken {
  userId: string;
  tokenId: string;
  expiresAt: Date;
}

const ALGORITHM = 'HS256';
const ISSUER = 'ops-dashboard';

/** Signs, checks and revokes session tokens. Used by the HTTP guards and by the socket gateway. */
@Injectable()
export class SessionTokenService {
  /** Token IDs that signed out early, with the time at which they would have ended anyway. */
  private readonly revoked = new Map<string, number>();
  private readonly revocations = new Subject<string>();
  private readonly key: Uint8Array;

  /** Emits the ID of each token as it is revoked. */
  readonly revoked$ = this.revocations.asObservable();

  constructor(private readonly env: EnvService) {
    this.key = new TextEncoder().encode(env.get('JWT_SECRET'));
  }

  async issue(userId: string): Promise<{ jwt: string; token: SessionToken }> {
    const tokenId = randomUUID();
    // JWT times are whole seconds.
    const expiresAtSeconds = Math.floor(Date.now() / 1000) + this.env.get('SESSION_TTL_SECONDS');
    const jwt = await new SignJWT()
      .setProtectedHeader({ alg: ALGORITHM })
      .setIssuer(ISSUER)
      .setSubject(userId)
      .setJti(tokenId)
      .setIssuedAt()
      .setExpirationTime(expiresAtSeconds)
      .sign(this.key);
    return { jwt, token: { userId, tokenId, expiresAt: new Date(expiresAtSeconds * 1000) } };
  }

  /** Null for a token that is missing, altered, expired or revoked. */
  async verify(jwt: string | undefined): Promise<SessionToken | null> {
    if (!jwt) return null;
    try {
      const { payload } = await jwtVerify(jwt, this.key, {
        algorithms: [ALGORITHM],
        issuer: ISSUER,
        requiredClaims: ['sub', 'jti', 'exp'],
      });
      const { sub, jti, exp } = payload;
      if (!sub || !jti || !exp || this.revoked.has(jti)) return null;
      return { userId: sub, tokenId: jti, expiresAt: new Date(exp * 1000) };
    } catch {
      return null;
    }
  }

  revoke(tokenId: string, expiresAt: Date): void {
    const now = Date.now();
    for (const [id, end] of this.revoked) if (end <= now) this.revoked.delete(id);
    this.revoked.set(tokenId, expiresAt.getTime());
    this.revocations.next(tokenId);
  }

  /** Bound to one session: another session's CSRF token is not accepted. */
  csrfTokenFor(tokenId: string): string {
    return createHmac('sha256', this.key).update(`csrf:${tokenId}`).digest('base64url');
  }

  isCsrfTokenValid(tokenId: string, given: string | undefined): boolean {
    const expected = Buffer.from(this.csrfTokenFor(tokenId));
    const received = Buffer.from(given ?? '');
    return expected.length === received.length && timingSafeEqual(expected, received);
  }
}
