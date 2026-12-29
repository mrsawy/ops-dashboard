import type { Coordinates, Place } from 'ops-shared';
import type { SeededRandom } from '@/common/random/seeded-random';

const AREAS: Place[] = [
  { label: 'Camden', lat: 51.5416, lng: -0.1433 },
  { label: 'Islington', lat: 51.5362, lng: -0.1033 },
  { label: 'Shoreditch', lat: 51.5265, lng: -0.0781 },
  { label: 'Canary Wharf', lat: 51.5054, lng: -0.0235 },
  { label: 'Greenwich', lat: 51.4826, lng: -0.0077 },
  { label: 'Brixton', lat: 51.4613, lng: -0.1156 },
  { label: 'Clapham', lat: 51.4618, lng: -0.1384 },
  { label: 'Battersea', lat: 51.4791, lng: -0.1557 },
  { label: 'Chelsea', lat: 51.4875, lng: -0.1687 },
  { label: 'Hammersmith', lat: 51.4927, lng: -0.2248 },
  { label: 'Notting Hill', lat: 51.5116, lng: -0.2056 },
  { label: 'Paddington', lat: 51.5154, lng: -0.1755 },
  { label: 'Westminster', lat: 51.4995, lng: -0.1248 },
  { label: 'Southwark', lat: 51.5035, lng: -0.0804 },
  { label: 'Hackney', lat: 51.545, lng: -0.0553 },
  { label: 'Stratford', lat: 51.5416, lng: -0.0042 },
];

const round = (value: number) => Math.round(value * 1e5) / 1e5;
export const toCoordinates = (lat: number, lng: number): Coordinates => ({
  lat: round(lat),
  lng: round(lng),
});

/** A point within about a kilometre of a well-known area. */
export function randomPlace(random: SeededRandom): Place {
  const { label, lat, lng } = random.pick(AREAS);
  return {
    label,
    ...toCoordinates(lat + random.between(-0.008, 0.008), lng + random.between(-0.012, 0.012)),
  };
}
