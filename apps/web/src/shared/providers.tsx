'use client';

import { useState, type ReactNode } from 'react';
import { QueryClientProvider, createQueryClient } from '@/shared/query';
import { Toaster, TooltipProvider } from '@/shared/ui';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
