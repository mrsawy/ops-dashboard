import { RequestStatus } from 'ops-shared';
import { randomPlace } from '@/common/random/london';
import { SeededRandom } from '@/common/random/seeded-random';
import {
  ON_JOB_COUNT,
  PROVIDER_COUNT,
  providerIdOf,
} from '@/providers/persistence/seed/providers.seed';
import type { RequestRecord } from '@/requests/domain/types/request-record.type';

const COUNTS: [RequestStatus, number][] = [
  [RequestStatus.Accepted, ON_JOB_COUNT],
  [RequestStatus.Pending, 240],
  [RequestStatus.Completed, 195],
  [RequestStatus.Cancelled, 50],
];

// Made-up people: any likeness to a real customer is chance.
const FIRST = [
  'Ada',
  'Bruno',
  'Celia',
  'Dmitri',
  'Esme',
  'Felix',
  'Gwen',
  'Hugo',
  'Iris',
  'Jonas',
  'Keira',
  'Leon',
  'Mina',
  'Nadia',
  'Oscar',
  'Petra',
  'Ravi',
  'Sofia',
  'Theo',
  'Willa',
];
const LAST = [
  'Abbott',
  'Bauer',
  'Castillo',
  'Dunn',
  'Eriksen',
  'Fontaine',
  'Gallagher',
  'Hughes',
  'Ivanov',
  'Jensen',
  'Khan',
  'Lowe',
  'Moretti',
  'Nash',
  'Osborne',
  'Patel',
  'Quinn',
  'Rossi',
  'Sato',
  'Turner',
];

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export const requestIdOf = (number: number) => `REQ-${String(number).padStart(4, '0')}`;

function ageOf(status: RequestStatus, random: SeededRandom): number {
  if (status === RequestStatus.Accepted) return random.between(10 * MINUTE, 50 * MINUTE);
  if (status === RequestStatus.Pending) return random.between(MINUTE, 2 * DAY);
  return random.between(2 * 60 * MINUTE, 14 * DAY);
}

export function seedRequests(seed: number, now: number): RequestRecord[] {
  const random = new SeededRandom(seed + 1);
  const drafts = COUNTS.flatMap(([status, count]) =>
    Array.from({ length: count }, (_, index) => {
      const createdAt = now - ageOf(status, random);
      const isPending = status === RequestStatus.Pending;
      const updatedAt = isPending
        ? createdAt
        : Math.min(createdAt + random.between(5 * MINUTE, 60 * MINUTE), now - MINUTE);
      const providerIndex =
        status === RequestStatus.Accepted ? index : Math.floor(random.next() * PROVIDER_COUNT);
      return {
        customer: `${random.pick(FIRST)} ${random.pick(LAST)}`,
        providerId:
          status === RequestStatus.Accepted || status === RequestStatus.Completed
            ? providerIdOf(providerIndex)
            : null,
        status,
        pickup: randomPlace(random),
        destination: randomPlace(random),
        createdAt,
        updatedAt,
      };
    }),
  );
  // Numbered by age, as a real system would.
  return drafts
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(({ createdAt, updatedAt, ...draft }, index) => ({
      id: requestIdOf(index + 1),
      ...draft,
      createdAt: new Date(createdAt).toISOString(),
      updatedAt: new Date(updatedAt).toISOString(),
      // Starting from the clock keeps versions rising across restarts, although memory is lost.
      version: now,
    }));
}
