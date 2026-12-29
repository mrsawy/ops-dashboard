'use client';

import { Moon, Sun } from 'lucide-react';
import { changeThemeFrom, chooseScheme, useColorScheme } from '@/shared/theme';
import { cn } from '@/shared/utils/class-names';

const ICON = 'absolute size-[1.2rem] transition-all';
const HIDDEN = 'scale-0 opacity-0';

/** Light or dark in one click. Until the first click the dashboard follows the device. */
export function ThemeToggle() {
  const isDark = useColorScheme() === 'dark';
  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={({ currentTarget }) =>
        void changeThemeFrom(currentTarget, () => chooseScheme(isDark ? 'light' : 'dark'))
      }
      className="relative inline-flex size-9 items-center justify-center rounded-md border bg-background transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <Sun aria-hidden className={cn(ICON, isDark && `${HIDDEN} -rotate-90`)} />
      <Moon aria-hidden className={cn(ICON, !isDark && `${HIDDEN} rotate-90`)} />
    </button>
  );
}
