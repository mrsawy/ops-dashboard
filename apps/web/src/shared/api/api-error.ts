import { AxiosError } from 'axios';
import type { ErrorEnvelope } from 'ops-shared';

/** Codes the client makes itself, when no API answer arrived. */
export enum ClientErrorCode {
  Network = 'NETWORK_ERROR',
  Unexpected = 'UNEXPECTED_RESPONSE',
}

/** Every failed call. Branch on `code`, never on `message`. */
export class ApiError extends Error {
  readonly name = 'ApiError';

  constructor(
    readonly code: string,
    readonly status: number | undefined,
    message: string,
  ) {
    super(message);
  }
}

const isErrorBody = (body: unknown): body is ErrorEnvelope =>
  typeof (body as ErrorEnvelope | null)?.error?.code === 'string';

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError && error.response) {
    const { status, data } = error.response;
    if (isErrorBody(data)) return new ApiError(data.error.code, status, data.error.message);
    return new ApiError(
      ClientErrorCode.Unexpected,
      status,
      'The server gave an unexpected answer.',
    );
  }
  return new ApiError(
    ClientErrorCode.Network,
    undefined,
    'The server cannot be reached. Check your connection.',
  );
}
