import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { LiveEvent } from 'ops-shared';
import { Subject } from 'rxjs';

type DistributiveOmit<Type, Key extends PropertyKey> = Type extends unknown
  ? Omit<Type, Key>
  : never;

/** Where features announce changes. The gateway passes them on to the browsers. */
@Injectable()
export class LiveEventsService {
  private readonly events = new Subject<LiveEvent>();
  readonly events$ = this.events.asObservable();

  publish(change: DistributiveOmit<LiveEvent, 'eventId'>): void {
    this.events.next({ eventId: randomUUID(), ...change } as LiveEvent);
  }

  /** Sends an event again exactly as it was, as an unreliable network might. */
  replay(event: LiveEvent): void {
    this.events.next(event);
  }
}
