import { ProviderStatus, STALE_LOCATION_MS, type Provider } from 'ops-shared';

export const PROVIDER_STATUS_LABELS: Record<ProviderStatus, string> = {
  [ProviderStatus.Available]: 'Available',
  [ProviderStatus.OnJob]: 'On a job',
  [ProviderStatus.Offline]: 'Offline',
};

export const isLocationStale = ({ locationUpdatedAt }: Provider, now: number) =>
  now - new Date(locationUpdatedAt).getTime() > STALE_LOCATION_MS;
