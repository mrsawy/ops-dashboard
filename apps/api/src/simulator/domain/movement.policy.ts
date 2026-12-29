import type { Coordinates } from 'ops-shared';
import { toCoordinates } from '@/common/random/london';

/** About 60 metres of latitude: what a van covers between two reports in town. */
const STEP_DEGREES = 0.0006;

export const hasArrived = (from: Coordinates, to: Coordinates) =>
  Math.hypot(to.lat - from.lat, to.lng - from.lng) <= STEP_DEGREES;

export function stepTowards(from: Coordinates, to: Coordinates): Coordinates {
  if (hasArrived(from, to)) return toCoordinates(to.lat, to.lng);
  const distance = Math.hypot(to.lat - from.lat, to.lng - from.lng);
  const share = STEP_DEGREES / distance;
  return toCoordinates(
    from.lat + (to.lat - from.lat) * share,
    from.lng + (to.lng - from.lng) * share,
  );
}
