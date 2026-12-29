import type { Metadata } from 'next';
import { LiveOperationsView } from '@/features/operations/providers';

export const metadata: Metadata = { title: 'Live operations' };

export default function LivePage() {
  return <LiveOperationsView />;
}
