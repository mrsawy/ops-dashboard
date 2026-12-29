import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/shared/theme/theme.css';
import { AppProviders } from '@/shared/providers';
import { THEME_SCRIPT } from '@/shared/theme/theme-script';

export const metadata: Metadata = {
  title: { default: 'Operations Dashboard', template: '%s · Operations Dashboard' },
  description: 'Monitor service requests and providers.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script below changes the class before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
