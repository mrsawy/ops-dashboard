import type { INestApplication } from '@nestjs/common';
import { ErrorCode, RequestStatus, type ServiceRequest } from 'ops-shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { VIEWER, createTestApp, expectError, signIn, type Client } from '../support/test-app';

describe('requests', () => {
  let app: INestApplication;
  let viewer: Client;
  beforeAll(async () => {
    app = await createTestApp();
    viewer = await signIn(app, VIEWER);
  });
  afterAll(() => app.close());

  const list = async (query = '') => (await viewer.get(`/requests${query}`)).body;

  it('seeds 500 requests over all four statuses, and the summary counts them', async () => {
    const { data: summary } = (await viewer.get('/requests/summary')).body;
    expect(Object.keys(summary).sort()).toEqual(Object.values(RequestStatus).sort());
    expect(Object.values<number>(summary).reduce((sum, count) => sum + count)).toBe(500);
    for (const status of Object.values(RequestStatus)) {
      expect(summary[status]).toBeGreaterThan(0);
      expect((await list(`?status=${status}`)).meta.total).toBe(summary[status]);
    }
  });

  it('gives pages that do not overlap, with their metadata', async () => {
    const first = await list('?page=1&pageSize=20');
    const second = await list('?page=2&pageSize=20');
    expect(first.meta).toEqual({ page: 1, pageSize: 20, total: 500, totalPages: 25 });
    const ids = [...first.data, ...second.data].map(({ id }: ServiceRequest) => id);
    expect(new Set(ids).size).toBe(40);
  });

  it('gives an empty page past the end', async () => {
    const page = await list('?page=999');
    expect(page.data).toEqual([]);
    expect(page.meta.total).toBe(500);
  });

  it('searches the ID, the customer and the provider, ignoring case', async () => {
    const byId = await list('?search=req-0007');
    expect(byId.data.map(({ id }: ServiceRequest) => id)).toEqual(['REQ-0007']);
    const byCustomer = await list('?search=khan&pageSize=100');
    expect(byCustomer.data.length).toBeGreaterThan(0);
    expect(byCustomer.data.every(({ customer }: ServiceRequest) => /khan/i.test(customer))).toBe(
      true,
    );
    const byProvider = await list('?search=amelia%20hart&pageSize=100');
    expect(byProvider.data.length).toBeGreaterThan(0);
    expect(byProvider.data.every((r: ServiceRequest) => r.provider?.name === 'Amelia Hart')).toBe(
      true,
    );
  });

  it('sorts in both directions and combines with a filter', async () => {
    const query = `?status=${RequestStatus.Completed}&sort=customer&pageSize=100`;
    const names = (page: { data: ServiceRequest[] }) => page.data.map(({ customer }) => customer);
    const ascending = names(await list(`${query}&order=asc`));
    expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b, 'en')));
    const descending = names(await list(`${query}&order=desc`));
    expect(descending).toEqual([...descending].sort((a, b) => b.localeCompare(a, 'en')));
  });

  it('refuses parameters that are not valid', async () => {
    for (const query of ['status=lost', 'sort=secret', 'page=0', 'pageSize=1000', 'other=1']) {
      expectError(await viewer.get(`/requests?${query}`), 400, ErrorCode.ValidationFailed);
    }
  });

  it('gives the details, or 404', async () => {
    const { data } = (await viewer.get('/requests/REQ-0001')).body;
    expect(data).toMatchObject({
      id: 'REQ-0001',
      pickup: { lat: expect.any(Number), lng: expect.any(Number) },
      destination: { lat: expect.any(Number), lng: expect.any(Number) },
    });
    expectError(await viewer.get('/requests/REQ-9999'), 404, ErrorCode.RequestNotFound);
  });

  it('exports every matching row, not only one page', async () => {
    const response = await viewer.get(`/requests/export?status=${RequestStatus.Pending}`);
    expect(response.headers['content-type']).toMatch('text/csv');
    const lines = response.text.split('\r\n');
    expect(lines[0]).toBe('"Request ID","Customer","Provider","Status","Created at","Updated at"');
    expect(lines).toHaveLength(241);
  });
});
