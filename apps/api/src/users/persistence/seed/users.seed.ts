import { UserRole, type SessionUser } from 'ops-shared';

/** Made-up test accounts, listed in the README. They open nothing but this demo. */
export const SEED_USERS: (SessionUser & { password: string })[] = [
  {
    id: 'USR-1',
    name: 'Olivia Admin',
    email: 'admin@ops.test',
    password: 'admin-demo-1234',
    role: UserRole.OperationsAdmin,
  },
  {
    id: 'USR-2',
    name: 'Victor Viewer',
    email: 'viewer@ops.test',
    password: 'viewer-demo-1234',
    role: UserRole.Viewer,
  },
];
