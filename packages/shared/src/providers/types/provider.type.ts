import type { Coordinates } from '../../requests/types/service-request.type.js';
import type { ProviderStatus } from '../enums/provider-status.enum.js';

export interface Provider {
  id: string;
  name: string;
  status: ProviderStatus;
  location: Coordinates;
  /** When the location was last reported. */
  locationUpdatedAt: string;
  /** Rises with every change. The higher version of a provider is always the newer one. */
  version: number;
}
