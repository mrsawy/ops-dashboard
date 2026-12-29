import { ProviderStatus, type Provider } from 'ops-shared';
import { randomPlace } from '@/common/random/london';
import { SeededRandom } from '@/common/random/seeded-random';

// Made-up names.
const NAMES = [
  'Amelia Hart',
  'Ben Okafor',
  'Chloe Mercer',
  'Daniel Reyes',
  'Ella Novak',
  'Farid Haddad',
  'Grace Liu',
  'Harry Whitlock',
  'Imogen Shaw',
  'Jamal Carter',
  'Kira Petrov',
  'Liam Doyle',
  'Maya Fernandez',
  'Noah Lindqvist',
  'Orla Byrne',
  'Priya Raman',
  'Quentin Moss',
  'Rosa Bianchi',
  'Samir Aziz',
  'Tessa Wilde',
  'Umar Siddiqui',
  'Vera Kowalski',
  'William Frost',
  'Yuki Tanaka',
  'Zoe Adler',
];

export const PROVIDER_COUNT = NAMES.length;
/** Providers who start on a job. Each has exactly one accepted request in the request seed. */
export const ON_JOB_COUNT = 15;
/** On a job, but its device never reports again. Shows what a stale location looks like. */
export const SILENT_PROVIDER_ID = 'PRV-15';
const OFFLINE_COUNT = 2;
const SILENT_FOR_MS = 4 * 60_000;

export const providerIdOf = (index: number) => `PRV-${String(index + 1).padStart(2, '0')}`;

const statusOf = (index: number) => {
  if (index < ON_JOB_COUNT) return ProviderStatus.OnJob;
  return index >= PROVIDER_COUNT - OFFLINE_COUNT
    ? ProviderStatus.Offline
    : ProviderStatus.Available;
};

export function seedProviders(seed: number, now: number): Provider[] {
  const random = new SeededRandom(seed);
  return NAMES.map((name, index) => {
    const id = providerIdOf(index);
    const status = statusOf(index);
    const { lat, lng } = randomPlace(random);
    const isSilent = id === SILENT_PROVIDER_ID || status === ProviderStatus.Offline;
    return {
      id,
      name,
      status,
      location: { lat, lng },
      locationUpdatedAt: new Date(now - (isSilent ? SILENT_FOR_MS : 0)).toISOString(),
      // Starting from the clock keeps versions rising across restarts, although memory is lost.
      version: now,
    };
  });
}
