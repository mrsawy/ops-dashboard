import type { INestApplication } from '@nestjs/common';
import { ErrorCode, RequestStatus, type LiveEvent, type ServiceRequest } from 'ops-shared';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import {
  ORIGIN,
  VIEWER,
  createTestApp,
  expectError,
  signIn,
  type Client,
} from '../support/test-app';

describe('cancelling a request', () => {
  let app: INestApplication;
  let admin: Client;
  let viewer: Client;
  beforeAll(async () => {
    app = await createTestApp();
    [admin, viewer] = await Promise.all([signIn(app), signIn(app, VIEWER)]);
  });
  beforeEach(() => admin.post('/simulator/reset'));
  afterAll(() => app.close());

  const firstWith = async (status: RequestStatus): Promise<ServiceRequest> =>
    (await admin.get(`/requests?status=${status}&pageSize=1`)).body.data[0];
  const statusOf = async (id: string) => (await admin.get(`/requests/${id}`)).body.data.status;

  it('lets an admin cancel a pending request, and tells everyone', async () => {
    const target = await firstWith(RequestStatus.Pending);
    const before = (await admin.get('/requests/summary')).body.data;
    const events: LiveEvent[] = [];
    const subscription = app
      .get(LiveEventsService)
      .events$.subscribe((event) => events.push(event));

    const response = await admin.post(`/requests/${target.id}/cancel`);
    subscription.unsubscribe();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: RequestStatus.Cancelled,
      version: target.version + 1,
    });
    expect(events).toEqual([
      expect.objectContaining({
        type: 'request.updated',
        entityId: target.id,
        version: target.version + 1,
        changes: expect.objectContaining({ status: RequestStatus.Cancelled }),
      }),
    ]);
    const after = (await admin.get('/requests/summary')).body.data;
    expect(after.pending).toBe(before.pending - 1);
    expect(after.cancelled).toBe(before.cancelled + 1);
  });

  it('refuses a viewer and changes nothing', async () => {
    const { id } = await firstWith(RequestStatus.Pending);
    expectError(await viewer.post(`/requests/${id}/cancel`), 403, ErrorCode.Forbidden);
    expect(await statusOf(id)).toBe(RequestStatus.Pending);
  });

  it('refuses a caller without a session', async () => {
    const response = await request(app.getHttpServer())
      .post('/requests/REQ-0001/cancel')
      .set('Origin', ORIGIN);
    expectError(response, 401, ErrorCode.Unauthenticated);
  });

  it('answers 404 for an unknown request', async () => {
    expectError(await admin.post('/requests/REQ-9999/cancel'), 404, ErrorCode.RequestNotFound);
  });

  it.each([RequestStatus.Accepted, RequestStatus.Completed, RequestStatus.Cancelled])(
    'answers 409 for a request that is %s',
    async (status) => {
      const { id } = await firstWith(status);
      expectError(await admin.post(`/requests/${id}/cancel`), 409, ErrorCode.RequestNotPending);
      expect(await statusOf(id)).toBe(status);
    },
  );

  it('lets only one of two simultaneous attempts succeed', async () => {
    const { id } = await firstWith(RequestStatus.Pending);
    const answers = await Promise.all([1, 2].map(() => admin.post(`/requests/${id}/cancel`)));
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 409]);
  });

  it("refuses a missing CSRF token, another session's token and another origin", async () => {
    const { id } = await firstWith(RequestStatus.Pending);
    const path = `/requests/${id}/cancel`;
    const attempts = [
      admin.post(path).set('X-CSRF-Token', ''),
      admin.post(path).set('X-CSRF-Token', viewer.session.csrfToken),
      admin.post(path).set('Origin', 'https://evil.example'),
    ];
    for (const attempt of attempts) expectError(await attempt, 403, ErrorCode.CsrfRejected);
    expect(await statusOf(id)).toBe(RequestStatus.Pending);
  });
});
