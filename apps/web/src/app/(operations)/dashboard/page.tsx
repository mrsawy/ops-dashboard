import type { Metadata } from 'next';
import { RequestDashboardView } from '@/features/operations/requests';

export const metadata: Metadata = { title: 'Requests' };

export default function DashboardPage() {
  return <RequestDashboardView />;
}
