'use client';

import { useSyncExternalStore } from 'react';
import { DARK_QUERY, STORAGE_KEY } from './theme-script';

export type ColorScheme = 'light' | 'dark';

const listeners = new Set<() => void>();

const readChoice = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // Storage is blocked, for example in a private window.
  }
};

function apply(scheme: ColorScheme): void {
  document.documentElement.classList.toggle('dark', scheme === 'dark');
  document.documentElement.style.colorScheme = scheme;
  listeners.forEach((notify) => notify());
}

export function chooseScheme(scheme: ColorScheme): void {
  try {
    localStorage.setItem(STORAGE_KEY, scheme);
  } catch {
    // The choice then lasts until the page is closed.
  }
  apply(scheme);
}

function subscribe(notify: () => void): () => void {
  const device = matchMedia(DARK_QUERY);
  const followDevice = () => {
    if (!readChoice()) apply(device.matches ? 'dark' : 'light');
  };
  listeners.add(notify);
  device.addEventListener('change', followDevice);
  return () => {
    listeners.delete(notify);
    device.removeEventListener('change', followDevice);
  };
}

/** The class on <html> is the one source of truth. */
const readScheme = (): ColorScheme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export const useColorScheme = (): ColorScheme =>
  useSyncExternalStore(subscribe, readScheme, () => 'light');
