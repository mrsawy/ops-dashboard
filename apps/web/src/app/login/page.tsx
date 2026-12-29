import type { Metadata } from 'next';
import { SignInView, type DemoAccount } from '@/features/common/auth';
import { toReturnPath } from '@/shared/utils/return-path';

export const metadata: Metadata = { title: 'Sign in' };

/** Read on the server when the page is asked for, so the accounts are in no script file. */
function readDemoAccounts(): DemoAccount[] {
  const { DEMO_LOGIN, ...env } = process.env;
  if (DEMO_LOGIN !== 'true') return [];
  return [
    { label: 'Operations admin', email: env.DEMO_ADMIN_EMAIL, password: env.DEMO_ADMIN_PASSWORD },
    { label: 'Read-only viewer', email: env.DEMO_VIEWER_EMAIL, password: env.DEMO_VIEWER_PASSWORD },
  ].filter((account): account is DemoAccount => Boolean(account.email && account.password));
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { next, reason } = await searchParams;
  return (
    <SignInView
      returnPath={toReturnPath(typeof next === 'string' ? next : undefined)}
      hasExpired={reason === 'expired'}
      demoAccounts={readDemoAccounts()}
    />
  );
}
