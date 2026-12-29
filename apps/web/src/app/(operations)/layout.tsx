'use client';

import { Suspense, type ReactNode } from 'react';
import { useSignOut } from '@/features/common/auth';
import { OperationsShellView } from '@/features/operations/shell';

export default function OperationsLayout({ children }: { children: ReactNode }) {
  const { mutate: signOut } = useSignOut();
  return (
    <OperationsShellView onSignOut={() => signOut()}>
      <Suspense>{children}</Suspense>
    </OperationsShellView>
  );
}
