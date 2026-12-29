import { flushSync } from 'react-dom';

const DURATION_MS = 400;

/** Changes the theme inside a circle that grows from the button. At once when the browser cannot. */
export async function changeThemeFrom(button: HTMLElement, change: () => void): Promise<void> {
  const wantsLessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (wantsLessMotion || typeof document.startViewTransition !== 'function') {
    change();
    return;
  }
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  // The page must have the new theme before the browser takes its picture.
  const transition = document.startViewTransition(() => flushSync(change));
  try {
    await transition.ready;
  } catch {
    // Skipped, for example in a hidden tab. The theme has changed all the same.
    return;
  }
  document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: DURATION_MS, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
  );
}
