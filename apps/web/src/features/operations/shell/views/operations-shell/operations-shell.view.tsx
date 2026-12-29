'use client';

import { Eye } from 'lucide-react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLiveProviders } from '@/features/operations/providers';
import { useLiveRequests } from '@/features/operations/requests';
import { SessionGate, useCanCancelRequests } from '@/shared/access';
import { RealtimeProvider } from '@/shared/realtime';
import {
  Badge,
  Separator,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  ThemeToggle,
} from '@/shared/ui';
import { ConnectionBanner, ConnectionStatus } from '../../components/connection-status';
import { OperationsSidebar, PAGES } from '../../components/operations-sidebar';

interface OperationsShellViewProps {
  children: ReactNode;
  onSignOut: () => void;
}

/** Around every signed-in page: the session, the live connection, the menu and the header. */
export function OperationsShellView({ children, onSignOut }: OperationsShellViewProps) {
  return (
    <SessionGate>
      <RealtimeProvider>
        <LiveUpdates />
        <SidebarProvider>
          <OperationsSidebar onSignOut={onSignOut} />
          <SidebarInset className="min-w-0">
            <ShellHeader />
            <ConnectionBanner />
            {children}
          </SidebarInset>
        </SidebarProvider>
      </RealtimeProvider>
    </SessionGate>
  );
}

/** Mounted on every page, so what is loaded stays up to date while another page is open. */
function LiveUpdates() {
  useLiveRequests();
  useLiveProviders();
  return null;
}

function ShellHeader() {
  const pathname = usePathname();
  const isReadOnly = !useCanCancelRequests();
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      <h1 className="truncate font-medium">{PAGES.find(({ path }) => path === pathname)?.title}</h1>
      <div className="ml-auto flex items-center gap-2">
        {isReadOnly && (
          <Badge variant="secondary">
            <Eye aria-hidden />
            Read-only
          </Badge>
        )}
        <ConnectionStatus />
        <ThemeToggle />
      </div>
    </header>
  );
}
