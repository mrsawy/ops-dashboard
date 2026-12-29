import type { Session } from 'ops-shared';
import { apiClient, setCsrfToken } from '@/shared/api';

export async function getSession(): Promise<Session> {
  const session = await apiClient.get<Session>('/auth/me');
  setCsrfToken(session.csrfToken);
  return session;
}
