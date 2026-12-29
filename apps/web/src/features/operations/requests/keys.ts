import { createKeys } from '@/shared/query';
import type { RequestListParams } from './types/request-list-params';

const keys = createKeys('requests');

export const requestKeys = {
  all: keys.all,
  lists: keys.of('list'),
  list: (params: RequestListParams) => keys.of('list', params),
  details: (id: string) => keys.of('details', id),
  summary: keys.of('summary'),
  cancel: keys.of('cancel'),
};
