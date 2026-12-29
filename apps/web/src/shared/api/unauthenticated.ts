type Listener = () => void;
const listeners = new Set<Listener>();

/** Calls the listener whenever the API says that the session has ended. */
export function onUnauthenticated(listener: Listener): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const announceUnauthenticated = () => listeners.forEach((notify) => notify());
