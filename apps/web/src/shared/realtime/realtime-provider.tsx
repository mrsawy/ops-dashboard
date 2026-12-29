'use client';

import { LIVE_EVENT, SOCKET_UNAUTHENTICATED, type LiveEvent } from 'ops-shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { io, type Socket } from 'socket.io-client';
import { sessionKeys } from '@/shared/access';
import { API_URL } from '@/shared/api';
import { useQueryClient } from '@/shared/query';

export type ConnectionState = 'connecting' | 'live' | 'reconnecting' | 'offline';
type Listener = (event: LiveEvent) => void;

interface Realtime {
  state: ConnectionState;
  reconnect: () => void;
  subscribe: (listener: Listener) => () => void;
}

/** Failed attempts after which "reconnecting" becomes "offline". Attempts go on all the same. */
const ATTEMPTS_BEFORE_OFFLINE = 4;
const SESSION_RECHECK_MS = 1_000;

const RealtimeContext = createContext<Realtime | null>(null);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const listeners = useRef(new Set<Listener>());
  const socketRef = useRef<Socket | null>(null);
  const [state, setState] = useState<ConnectionState>('connecting');

  useEffect(() => {
    const socket = io(API_URL, {
      transports: ['websocket'],
      withCredentials: true,
      reconnectionDelay: 500,
      reconnectionDelayMax: 10_000,
    });
    socketRef.current = socket;
    let recheck: ReturnType<typeof setTimeout> | undefined;

    // Socket.IO does not come back by itself when the server closed or refused the connection. If the
    // session is over, this asks the API and lands on the sign-in page. If not, it connects again.
    const recheckSession = () => {
      clearTimeout(recheck);
      recheck = setTimeout(() => {
        void queryClient.refetchQueries({ queryKey: sessionKeys.all }).then(() => {
          if (socketRef.current === socket) socket.connect();
        });
      }, SESSION_RECHECK_MS);
    };

    socket.on('connect', () => {
      setState('live');
      // Listening comes first and the refetch second, so nothing falls between the two. What arrives
      // twice is sorted out by version.
      void queryClient.invalidateQueries();
    });
    socket.on('disconnect', (reason) => {
      setState(navigator.onLine ? 'reconnecting' : 'offline');
      if (reason === 'io server disconnect') recheckSession();
    });
    socket.on('connect_error', (error) => {
      setState((current) => (current === 'live' ? 'reconnecting' : current));
      if (error.message === SOCKET_UNAUTHENTICATED) recheckSession();
    });
    socket.io.on('reconnect_attempt', (attempt) => {
      setState(attempt > ATTEMPTS_BEFORE_OFFLINE || !navigator.onLine ? 'offline' : 'reconnecting');
    });
    socket.on(LIVE_EVENT, (event: LiveEvent) => {
      listeners.current.forEach((notify) => notify(event));
    });

    // The browser knows at once; the socket would notice only after a missed heartbeat.
    const goOffline = () => {
      setState('offline');
      socket.io.engine?.close();
    };
    const goOnline = () => socket.connect();
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);

    return () => {
      socketRef.current = null;
      clearTimeout(recheck);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
      socket.disconnect();
    };
  }, [queryClient]);

  const subscribe = useCallback((listener: Listener) => {
    listeners.current.add(listener);
    return () => void listeners.current.delete(listener);
  }, []);
  const reconnect = useCallback(() => {
    socketRef.current?.disconnect().connect();
  }, []);

  const value = useMemo(() => ({ state, reconnect, subscribe }), [state, reconnect, subscribe]);
  return <RealtimeContext value={value}>{children}</RealtimeContext>;
}

export function useRealtime(): Realtime {
  const realtime = useContext(RealtimeContext);
  if (!realtime) throw new Error('useRealtime needs RealtimeProvider.');
  return realtime;
}
