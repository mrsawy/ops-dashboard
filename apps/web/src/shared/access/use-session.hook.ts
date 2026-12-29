import { UserRole, type Session } from 'ops-shared';
import { useApiQuery } from '@/shared/query';
import { getSession } from './get-session.action';
import { sessionKeys } from './session-keys';

/** Null while the user is signing out. */
export const useSessionQuery = () =>
  useApiQuery<Session | null>({ queryKey: sessionKeys.all, queryFn: getSession });

export const useSession = (): Session | null => useSessionQuery().data ?? null;

/** Only decides what is shown. The API checks the role again on every call. */
export const useCanCancelRequests = (): boolean =>
  useSession()?.user.role === UserRole.OperationsAdmin;
