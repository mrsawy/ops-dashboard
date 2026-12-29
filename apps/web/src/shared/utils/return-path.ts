const HOME = '/dashboard';

/** Where to go after signing in. Anything but a path of this site is refused, so a link cannot send
 * the user elsewhere. */
export function toReturnPath(next: string | undefined): string {
  if (!next?.startsWith('/')) return HOME;
  const base = 'http://dashboard.invalid';
  try {
    const url = new URL(next, base);
    return url.origin === base && url.pathname !== '/login' ? url.pathname + url.search : HOME;
  } catch {
    return HOME;
  }
}
