import type { INestApplication } from '@nestjs/common';
import { ErrorCode, UserRole } from 'ops-shared';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ADMIN, ORIGIN, VIEWER, createTestApp, expectError, signIn } from '../support/test-app';

describe('auth', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());

  const login = (body: object) =>
    request(app.getHttpServer()).post('/auth/login').set('Origin', ORIGIN).send(body);

  it('starts a session in an httpOnly cookie and never shows the token', async () => {
    const response = await login(ADMIN);
    expect(response.status).toBe(200);
    expect(response.body.data.user).toMatchObject({ role: UserRole.OperationsAdmin });
    const cookie = response.headers['set-cookie']![0]!;
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(response.text).not.toContain(cookie.split(';')[0]!.split('=')[1]);
  });

  it('gives the same answer for a wrong password and an unknown address', async () => {
    const wrong = await login({ ...ADMIN, password: 'nope' });
    const unknown = await login({ email: 'nobody@ops.test', password: 'nope' });
    expectError(wrong, 401, ErrorCode.InvalidCredentials);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('refuses a body that is not valid', async () => {
    expectError(await login({ email: 'x' }), 400, ErrorCode.ValidationFailed);
  });

  it('refuses sign-in from another site', async () => {
    const response = await login(ADMIN).set('Origin', 'https://evil.example');
    expectError(response, 403, ErrorCode.CsrfRejected);
  });

  it('describes the caller', async () => {
    const viewer = await signIn(app, VIEWER);
    const response = await viewer.get('/auth/me');
    expect(response.body.data).toEqual(viewer.session);
    expect(viewer.session.user.role).toBe(UserRole.Viewer);
  });

  it('needs a session on every other route', async () => {
    for (const path of [
      '/auth/me',
      '/requests',
      '/requests/summary',
      '/requests/export',
      '/providers',
    ]) {
      expectError(await request(app.getHttpServer()).get(path), 401, ErrorCode.Unauthenticated);
    }
  });

  it('refuses an altered token', async () => {
    const { cookie } = await signIn(app);
    const [head, , signature] = cookie.split('.');
    const payload = Buffer.from(JSON.stringify({ sub: 'USR-1', jti: 'x', exp: 9_999_999_999 }));
    const forged = [head, payload.toString('base64url'), signature].join('.');
    const response = await request(app.getHttpServer()).get('/auth/me').set('Cookie', forged);
    expectError(response, 401, ErrorCode.Unauthenticated);
  });

  it('ends the session at sign-out, even for a copied cookie', async () => {
    const admin = await signIn(app);
    expect((await admin.post('/auth/logout')).status).toBe(204);
    expectError(await admin.get('/auth/me'), 401, ErrorCode.Unauthenticated);
  });

  it('allows only the dashboard to read answers from a browser', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .set('Origin', 'https://evil.example');
    expect(response.headers['access-control-allow-origin']).toBe(ORIGIN);
  });
});

describe('an expired session', () => {
  it('is refused', async () => {
    const app = await createTestApp({ SESSION_TTL_SECONDS: '1' });
    try {
      const admin = await signIn(app);
      await new Promise((resolve) => setTimeout(resolve, 1_100));
      expectError(await admin.get('/auth/me'), 401, ErrorCode.Unauthenticated);
    } finally {
      await app.close();
    }
  });
});
