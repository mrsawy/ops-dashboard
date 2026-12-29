import { HttpResponse, http } from 'msw';
import {
  ErrorCode,
  RequestStatus,
  type RequestSummary,
  type ServiceRequest,
  type ServiceRequestDetails,
} from 'ops-shared';
import { API } from '@/shared/testing/mock-api';

const TIME = '2026-12-01T10:00:00.000Z';

export const requestOf = (number: number, status = RequestStatus.Pending): ServiceRequest => ({
  id: `REQ-${String(number).padStart(4, '0')}`,
  customer: `Customer ${number}`,
  provider: null,
  status,
  createdAt: TIME,
  updatedAt: TIME,
  version: 1,
});

const detailsOf = (request: ServiceRequest): ServiceRequestDetails => ({
  ...request,
  pickup: { label: 'Camden', lat: 51.54, lng: -0.14 },
  destination: { label: 'Brixton', lat: 51.46, lng: -0.11 },
});

export const errorOf = (status: number, code: ErrorCode, message = 'Refused by the API.') =>
  HttpResponse.json({ error: { code, message } }, { status });

/** A small API with its own state, like the real one. */
export function createRequestsMock(count = 25) {
  const requests = Array.from({ length: count }, (_, index) =>
    requestOf(index + 1, index % 5 === 4 ? RequestStatus.Completed : RequestStatus.Pending),
  );
  const find = (id: unknown) => requests.find((request) => request.id === id);
  const summarize = () =>
    Object.fromEntries(
      Object.values(RequestStatus).map((status) => [
        status,
        requests.filter((request) => request.status === status).length,
      ]),
    ) as RequestSummary;

  const handlers = [
    http.get(`${API}/requests`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const [page, pageSize] = [Number(query.get('page')), Number(query.get('pageSize'))];
      const search = query.get('search')?.toLowerCase() ?? '';
      const matching = requests.filter(
        ({ status, customer }) =>
          (!query.get('status') || status === query.get('status')) &&
          customer.toLowerCase().includes(search),
      );
      return HttpResponse.json({
        data: matching.slice((page - 1) * pageSize, page * pageSize),
        meta: {
          page,
          pageSize,
          total: matching.length,
          totalPages: Math.max(1, Math.ceil(matching.length / pageSize)),
        },
      });
    }),
    http.get(`${API}/requests/summary`, () => HttpResponse.json({ data: summarize() })),
    http.get(`${API}/requests/:id`, ({ params }) => {
      const request = find(params.id);
      return request
        ? HttpResponse.json({ data: detailsOf(request) })
        : errorOf(404, ErrorCode.RequestNotFound);
    }),
    http.post(`${API}/requests/:id/cancel`, ({ params }) => {
      const request = find(params.id);
      if (!request) return errorOf(404, ErrorCode.RequestNotFound);
      Object.assign(request, { status: RequestStatus.Cancelled, version: request.version + 1 });
      return HttpResponse.json({ data: detailsOf(request) });
    }),
  ];
  return { requests, handlers };
}
