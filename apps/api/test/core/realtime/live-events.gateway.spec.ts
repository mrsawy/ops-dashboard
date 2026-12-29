import type { INestApplication } from '@nestjs/common';
import { LIVE_EVENT, SOCKET_UNAUTHENTICATED, type LiveEvent } from 'ops-shared';
import { io, type Socket } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ORIGIN, createTestApp, signIn } from '../../support/test-app';

describe('live events gateway', () => {
  let app: INestApplication;
  const sockets: Socket[] = [];
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterEach(() => sockets.splice(0).forEach((socket) => socket.disconnect()));
  afterAll(() => app.close());

  const open = async (cookie?: string, origin = ORIGIN, target = app): Promise<Socket> => {
    const socket = io((await target.getUrl()).replace('[::1]', 'localhost'), {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      extraHeaders: { origin, ...(cookie && { cookie }) },
    });
    sockets.push(socket);
    return socket;
  };
  const next = <Value>(socket: Socket, name: string) =>
    new Promise<Value>((resolve) => socket.once(name, resolve));

  it('sends changes to a signed-in browser', async () => {
    const admin = await signIn(app);
    const socket = await open(admin.cookie);
    await next(socket, 'connect');
    const received = next<LiveEvent>(socket, LIVE_EVENT);
    const { data } = (await admin.get('/requests?status=pending&pageSize=1')).body;
    await admin.post(`/requests/${data[0].id}/cancel`);
    expect(await received).toMatchObject({ entityId: data[0].id, version: data[0].version + 1 });
  });

  it('refuses a socket without a session', async () => {
    const error = await next<Error>(await open(), 'connect_error');
    expect(error.message).toBe(SOCKET_UNAUTHENTICATED);
  });

  it('refuses a socket opened by another site', async () => {
    const { cookie } = await signIn(app);
    const socket = await open(cookie, 'https://evil.example');
    expect(await next<Error>(socket, 'connect_error')).toBeInstanceOf(Error);
  });

  it('closes the socket when its session signs out', async () => {
    const admin = await signIn(app);
    const socket = await open(admin.cookie);
    await next(socket, 'connect');
    const closed = next<string>(socket, 'disconnect');
    await admin.post('/auth/logout');
    expect(await closed).toBeTruthy();
  });

  it('closes the socket when its session expires', async () => {
    const shortLived = await createTestApp({ SESSION_TTL_SECONDS: '2' });
    try {
      const socket = await open((await signIn(shortLived)).cookie, ORIGIN, shortLived);
      await next(socket, 'connect');
      expect(await next<string>(socket, 'disconnect')).toBe('io server disconnect');
    } finally {
      await shortLived.close();
    }
  });
});
