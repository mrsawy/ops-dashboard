import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

type Changes = Record<string, string | undefined>;

/**
 * Screen state kept in the address, so a link or a reload shows the same screen. Uses the History API
 * directly: Next keeps `useSearchParams` in step and does not ask its server for the page again.
 */
export function useUrlParams() {
  const params = useSearchParams();
  const update = useCallback((changes: Changes, how: 'push' | 'replace' = 'push') => {
    const next = new URLSearchParams(location.search);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    const query = next.toString();
    const url = query ? `?${query}` : location.pathname;
    if (how === 'push') history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }, []);
  return { params, update };
}
