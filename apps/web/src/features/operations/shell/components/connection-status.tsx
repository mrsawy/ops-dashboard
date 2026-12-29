import { LoaderCircle, Radio, WifiOff, type LucideIcon } from 'lucide-react';
import { useRealtime, type ConnectionState } from '@/shared/realtime';
import { Badge, Button } from '@/shared/ui';

const STATES: Record<ConnectionState, { label: string; icon: LucideIcon; iconClass?: string }> = {
  connecting: { label: 'Connecting', icon: LoaderCircle, iconClass: 'animate-spin' },
  live: { label: 'Live', icon: Radio, iconClass: 'text-status-completed' },
  reconnecting: { label: 'Reconnecting', icon: LoaderCircle, iconClass: 'animate-spin' },
  offline: { label: 'Offline', icon: WifiOff },
};

export function ConnectionStatus() {
  const { state } = useRealtime();
  const { label, icon: Icon, iconClass } = STATES[state];
  return (
    <Badge variant="outline" role="status" data-testid="connection-status">
      <Icon aria-hidden className={iconClass} />
      {label}
    </Badge>
  );
}

/** Says clearly that the screen may be behind. Everything is loaded again once the line is back. */
export function ConnectionBanner() {
  const { state, reconnect } = useRealtime();
  if (state === 'live' || state === 'connecting') return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted px-4 py-2 text-sm md:px-6">
      <p>
        {state === 'offline'
          ? 'There is no live connection. What you see may be out of date.'
          : 'The live connection was lost. Reconnecting…'}
      </p>
      {state === 'offline' && (
        <Button size="sm" variant="outline" onClick={reconnect}>
          Reconnect now
        </Button>
      )}
    </div>
  );
}
