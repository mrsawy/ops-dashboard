import { useMutation, type UseMutationOptions } from '@tanstack/react-query';
import type { ApiError } from '@/shared/api';

export const useApiMutation = <Data, Variables = void, Context = unknown>(
  options: UseMutationOptions<Data, ApiError, Variables, Context>,
) => useMutation(options);
