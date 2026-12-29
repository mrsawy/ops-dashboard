import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { clearVersionStores } from '@/shared/realtime';
import { mockApi } from './mock-api';

vi.mock('next/navigation', () => import('./next-navigation'));
vi.mock('socket.io-client', () => import('./fake-socket'));

// Browser features that jsdom does not have.
window.matchMedia ??= ((media: string) => ({
  media,
  matches: false,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
})) as unknown as typeof window.matchMedia;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= () => undefined;
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => undefined;

beforeAll(() => mockApi.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  history.replaceState(null, '', '/dashboard');
  clearVersionStores();
});
afterEach(() => {
  cleanup();
  mockApi.resetHandlers();
});
afterAll(() => mockApi.close());
