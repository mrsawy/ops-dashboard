import type { Provider } from '../../providers/types/provider.type.js';
import type { ServiceRequest } from '../../requests/types/service-request.type.js';

/**
 * Every event carries all the fields that can change, not only those that did. A client that
 * missed an event is therefore complete again after the next one.
 */
export type RequestChanges = Pick<ServiceRequest, 'status' | 'provider' | 'updatedAt'>;
export type ProviderChanges = Pick<Provider, 'status' | 'location' | 'locationUpdatedAt'>;

interface LiveEventBase<Type extends string, Changes> {
  eventId: string;
  type: Type;
  entityId: string;
  /** The entity's version after this change. */
  version: number;
  occurredAt: string;
  changes: Changes;
}

export type RequestUpdatedEvent = LiveEventBase<'request.updated', RequestChanges>;
export type ProviderUpdatedEvent = LiveEventBase<'provider.updated', ProviderChanges>;
export type LiveEvent = RequestUpdatedEvent | ProviderUpdatedEvent;
export type LiveEventType = LiveEvent['type'];
export type LiveEventOf<Type extends LiveEventType> = Extract<LiveEvent, { type: Type }>;
