import type { Session } from 'ops-shared';
import type { LoginDto } from 'ops-shared/dto';
import { apiClient, setCsrfToken } from '@/shared/api';

export async function signIn(credentials: LoginDto): Promise<Session> {
  const session = await apiClient.post<Session>('/auth/login', credentials);
  setCsrfToken(session.csrfToken);
  return session;
}
