import type { INestApplication } from '@nestjs/common';
import { ErrorCode, RequestStatus, type LiveEvent, type Provider } from 'ops-shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import { SILENT_PROVIDER_ID } from '@/providers/persistence/seed/providers.seed';
import { SimulatorService } from '@/simulator/application/services/simulator.service';
import { createTestApp, expectError, signIn, type Client } from '../support/test-app';

describe('simulator', () => {
  let app: INestApplication;
  let admin: Client;
  let simulator: SimulatorService;
  beforeAll(async () => {
    app = await createTestApp();
    admin = await signIn(app);
    simulator = app.get(SimulatorService);
  });
  beforeEach(() => simulator.reset());
  afterAll(() => app.close());

  const record = (ticks: number): LiveEvent[] => {
    const events: LiveEvent[] = [];
    const subscription = app
      .get(LiveEventsService)
      .events$.subscribe((event) => events.push(event));
    simulator.step(ticks);
    subscription.unsubscribe();
    return events;
  };
  const providers = async (): Promise<Provider[]> => (await admin.get('/providers')).body.data;

  it('plays the same events after every reset', () => {
    const essence = (events: LiveEvent[]) =>
      events.map(({ type, entityId, changes }) => [
        type,
        entityId,
        changes.status,
        'location' in changes ? changes.location : null,
      ]);
    const first = essence(record(60));
    simulator.reset();
    expect(essence(record(60))).toEqual(first);
  });

  it('keeps the API in step with the newest event of every entity', async () => {
    const newest = new Map<string, LiveEvent>();
    for (const event of record(120)) {
      if (event.version > (newest.get(event.entityId)?.version ?? 0))
        newest.set(event.entityId, event);
    }
    const byId = new Map((await providers()).map((provider) => [provider.id, provider]));
    for (const [id, { type, version, changes }] of newest) {
      const entity =
        type === 'provider.updated' ? byId.get(id) : (await admin.get(`/requests/${id}`)).body.data;
      expect(entity).toMatchObject({ version, ...changes });
    }
  });

  it('sends duplicate and outdated events on purpose', () => {
    const events = record(120);
    const seen = new Map<string, number>();
    let outdated = 0;
    for (const { entityId, version } of events) {
      if (version < (seen.get(entityId) ?? 0)) outdated += 1;
      seen.set(entityId, Math.max(version, seen.get(entityId) ?? 0));
    }
    expect(new Set(events.map(({ eventId }) => eventId)).size).toBeLessThan(events.length);
    expect(outdated).toBeGreaterThan(0);
  });

  it('starts versions higher after a reset, so clients do not take new data for old', async () => {
    simulator.step(10);
    const before = Math.max(...(await providers()).map(({ version }) => version));
    await new Promise((resolve) => setTimeout(resolve, 50));
    simulator.reset();
    expect(Math.min(...(await providers()).map(({ version }) => version))).toBeGreaterThan(before);
  });

  it('never moves the silent provider', async () => {
    const find = async () => (await providers()).find(({ id }) => id === SILENT_PROVIDER_ID);
    const before = await find();
    simulator.step(100);
    expect(await find()).toEqual(before);
  });

  it('keeps every accepted request with a provider who is on that job', async () => {
    simulator.step(300);
    const { data } = (await admin.get(`/requests?status=${RequestStatus.Accepted}&pageSize=100`))
      .body;
    const busy = (await providers())
      .filter(({ status }) => status === 'on_job')
      .map(({ id }) => id);
    expect(data.map((r: { provider: { id: string } }) => r.provider.id).sort()).toEqual(
      busy.sort(),
    );
  });

  it('hides the controls unless they are switched on', async () => {
    const closed = await createTestApp({ ENABLE_TEST_CONTROLS: 'false' });
    try {
      const client = await signIn(closed);
      expectError(await client.post('/simulator/reset'), 404, ErrorCode.NotFound);
    } finally {
      await closed.close();
    }
  });
});
