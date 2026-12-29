interface Versioned {
  id: string;
  version: number;
}

const stores = new Set<VersionStore<never, unknown>>();

/** Forgets every version, for when another person signs in. */
export const clearVersionStores = () => stores.forEach((store) => store.clear());

/**
 * Remembers the newest state the server has confirmed for each entity, wherever it came from.
 * Both live events and API answers pass through it, so neither can put older data on the screen.
 */
export class VersionStore<Entity extends Versioned, Changes> {
  private readonly latest = new Map<string, { version: number; changes: Changes }>();

  constructor(private readonly changesOf: (entity: Entity) => Changes) {
    stores.add(this as unknown as VersionStore<never, unknown>);
  }

  /** False for a duplicate or an older event, which must then be ignored. */
  accept(id: string, version: number, changes: Changes): boolean {
    const known = this.latest.get(id);
    if (known && version <= known.version) return false;
    this.latest.set(id, { version, changes });
    return true;
  }

  /** Brings an API answer up to date if a newer event overtook it. */
  reconcile<Answer extends Entity>(entity: Answer): Answer {
    const known = this.latest.get(entity.id);
    if (known && known.version > entity.version) {
      return { ...entity, ...known.changes, version: known.version };
    }
    this.latest.set(entity.id, { version: entity.version, changes: this.changesOf(entity) });
    return entity;
  }

  /** What the server last confirmed: the state to go back to when an optimistic change fails. */
  confirmed(id: string): (Changes & { version: number }) | undefined {
    const known = this.latest.get(id);
    return known && { ...known.changes, version: known.version };
  }

  clear(): void {
    this.latest.clear();
  }
}
