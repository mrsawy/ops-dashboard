import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ErrorCode, type Session } from 'ops-shared';
import request from 'supertest';
import { expect } from 'vitest';
import { AppModule } from '@/app.module';
import { configureApp } from '@/common/http/configure-app.util';
import { parseEnv } from '@/config/env.schema';
import { EnvService } from '@/config/env.service';

export const ORIGIN = 'http://localhost:3000';
export const ADMIN = { email: 'admin@ops.test', password: 'admin-demo-1234' };
export const VIEWER = { email: 'viewer@ops.test', password: 'viewer-demo-1234' };

/** The real application with a silent simulator: nothing changes unless the test asks for it. */
export async function createTestApp(env: Record<string, string> = {}): Promise<INestApplication> {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(EnvService)
    .useValue(
      new EnvService(
        parseEnv({
          JWT_SECRET: 'test-secret-test-secret-test-secret',
          COOKIE_SECURE: 'false',
          SIMULATOR_ENABLED: 'false',
          ENABLE_TEST_CONTROLS: 'true',
          WEB_ORIGIN: ORIGIN,
          ...env,
        }),
      ),
    )
    .compile();
  const app = module.createNestApplication();
  configureApp(app);
  await app.listen(0);
  return app;
}

export interface Client {
  session: Session;
  cookie: string;
  get(path: string): request.Test;
  post(path: string, body?: object): request.Test;
}

export async function signIn(app: INestApplication, account = ADMIN): Promise<Client> {
  const server = app.getHttpServer();
  const response = await request(server).post('/auth/login').set('Origin', ORIGIN).send(account);
  expect(response.status).toBe(200);
  const session: Session = response.body.data;
  const cookie = response.headers['set-cookie']![0]!.split(';')[0]!;
  return {
    session,
    cookie,
    get: (path) => request(server).get(path).set('Cookie', cookie),
    post: (path, body = {}) =>
      request(server)
        .post(path)
        .set('Cookie', cookie)
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', session.csrfToken)
        .send(body),
  };
}

export function expectError(response: request.Response, status: number, code: ErrorCode): void {
  expect({ status: response.status, code: response.body.error?.code }).toEqual({ status, code });
}
