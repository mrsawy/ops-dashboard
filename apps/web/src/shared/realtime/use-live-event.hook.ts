import type { LiveEventOf, LiveEventType } from 'ops-shared';
import { useEffect, useEffectEvent } from 'react';
import { useRealtime } from './realtime-provider';

/** Calls the handler for every live event of one type, as long as the component is mounted. */
export function useLiveEvent<Type extends LiveEventType>(
  type: Type,
  handler: (event: LiveEventOf<Type>) => void,
): void {
  const { subscribe } = useRealtime();
  const handle = useEffectEvent(handler);
  useEffect(
    () =>
      subscribe((event) => {
        if (event.type === type) handle(event as LiveEventOf<Type>);
      }),
    [subscribe, type],
  );
}
