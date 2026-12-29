import { useMemo, useSyncExternalStore } from 'react';
import { vi } from 'vitest';

/** Next's hooks on top of the real History API, which the app writes to. */
const listeners = new Set<() => void>();
for (const method of ['pushState', 'replaceState'] as const) {
  const original = history[method].bind(history);
  history[method] = (...args) => {
    original(...args);
    listeners.forEach((notify) => notify());
  };
}
window.addEventListener('popstate', () => listeners.forEach((notify) => notify()));

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

export function useSearchParams() {
  const search = useSyncExternalStore(subscribe, () => location.search);
  return useMemo(() => new URLSearchParams(search), [search]);
}
export const usePathname = () => useSyncExternalStore(subscribe, () => location.pathname);
export const router = { replace: vi.fn(), push: vi.fn() };
export const useRouter = () => router;
