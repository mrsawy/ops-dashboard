import { beforeEach, describe, expect, it } from 'vitest';
import { VersionStore, clearVersionStores } from '../version-store';

interface Thing {
  id: string;
  version: number;
  name: string;
  state: string;
}

describe('VersionStore', () => {
  const store = new VersionStore<Thing, { state: string }>(({ state }) => ({ state }));
  const thing = (version: number, state: string): Thing => ({ id: 'a', name: 'A', version, state });
  beforeEach(clearVersionStores);

  it('accepts only events newer than anything seen', () => {
    expect(store.accept('a', 2, { state: 'two' })).toBe(true);
    expect(store.accept('a', 2, { state: 'again' })).toBe(false);
    expect(store.accept('a', 1, { state: 'one' })).toBe(false);
    expect(store.accept('a', 3, { state: 'three' })).toBe(true);
    expect(store.accept('b', 1, { state: 'other' })).toBe(true);
  });

  it('refuses an event older than what the API already answered', () => {
    store.reconcile(thing(5, 'five'));
    expect(store.accept('a', 4, { state: 'four' })).toBe(false);
  });

  it('brings a slow API answer up to date', () => {
    store.accept('a', 6, { state: 'six' });
    expect(store.reconcile(thing(3, 'three'))).toEqual({ ...thing(6, 'six') });
  });

  it('keeps a newer API answer as it is', () => {
    store.accept('a', 1, { state: 'one' });
    const answer = thing(2, 'two');
    expect(store.reconcile(answer)).toBe(answer);
    expect(store.confirmed('a')).toEqual({ state: 'two', version: 2 });
  });
});
