import { ProviderStatus, STALE_LOCATION_MS, type Provider } from 'ops-shared';
import { describe, expect, it } from 'vitest';
import { isLocationStale } from '../utils/provider-status';

describe('isLocationStale', () => {
  const now = Date.parse('2026-12-01T10:00:00Z');
  const reportedAgo = (ms: number): Provider => ({
    id: 'PRV-01',
    name: 'Amelia Hart',
    status: ProviderStatus.Available,
    location: { lat: 51.5, lng: -0.1 },
    locationUpdatedAt: new Date(now - ms).toISOString(),
    version: 1,
  });

  it('turns stale just after the limit', () => {
    expect(isLocationStale(reportedAgo(STALE_LOCATION_MS), now)).toBe(false);
    expect(isLocationStale(reportedAgo(STALE_LOCATION_MS + 1), now)).toBe(true);
  });
});
