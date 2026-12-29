type Handler = (...args: never[]) => void;

/** Stands in for Socket.IO, so a test decides when the line drops and what arrives. */
class FakeEmitter {
  private readonly handlers = new Map<string, Set<Handler>>();

  on(name: string, handler: Handler): this {
    this.handlers.set(name, (this.handlers.get(name) ?? new Set()).add(handler));
    return this;
  }

  receive(name: string, ...args: unknown[]): void {
    this.handlers.get(name)?.forEach((handler) => handler(...(args as never[])));
  }
}

class FakeSocket extends FakeEmitter {
  readonly io = Object.assign(new FakeEmitter(), { engine: { close: () => undefined } });
  connect(): this {
    return this;
  }
  disconnect(): this {
    return this;
  }
}

export let socket = new FakeSocket();
export const io = () => {
  socket = new FakeSocket();
  return socket;
};
