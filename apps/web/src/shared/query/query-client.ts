import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api';
import { STALE } from './presets';

/** A refusal (4xx) will not change by asking again. A network or server failure may. */
export const shouldRetry = (failures: number, error: unknown): boolean => {
  const status = error instanceof ApiError ? error.status : undefined;
  return failures < 2 && (status === undefined || status >= 500);
};

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, staleTime: STALE.short },
      mutations: { retry: false },
    },
  });
