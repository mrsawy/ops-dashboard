import axios, { type AxiosRequestConfig } from 'axios';
import { ErrorCode, type DataEnvelope, type PageEnvelope } from 'ops-shared';
import { API_URL } from './api-config';
import { toApiError } from './api-error';
import { getCsrfToken } from './csrf-token';
import { announceUnauthenticated } from './unauthenticated';

type Options = Pick<AxiosRequestConfig, 'params' | 'signal'>;

// The session travels in an httpOnly cookie.
const http = axios.create({ baseURL: API_URL, timeout: 15_000, withCredentials: true });

async function send<Body>(config: AxiosRequestConfig): Promise<Body> {
  try {
    return (await http.request<Body>(config)).data;
  } catch (cause) {
    const error = toApiError(cause);
    if (error.code === ErrorCode.Unauthenticated) announceUnauthenticated();
    throw error;
  }
}

/** Opens the `{ data }` envelope and throws `ApiError`. Only `*.action.ts` files call it. */
export const apiClient = {
  get: async <Data>(url: string, options?: Options) =>
    (await send<DataEnvelope<Data>>({ ...options, url })).data,
  getPage: <Item>(url: string, options?: Options) => send<PageEnvelope<Item>>({ ...options, url }),
  getFile: (url: string, options?: Options) =>
    send<Blob>({ ...options, url, responseType: 'blob' }),
  post: async <Data>(url: string, data?: unknown) => {
    const body = await send<DataEnvelope<Data> | undefined>({
      url,
      data,
      method: 'POST',
      headers: { 'X-CSRF-Token': getCsrfToken() ?? '' },
    });
    return body?.data as Data;
  },
};
