import type { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';

/** CORS does not cover WebSocket connections, so the Origin of every handshake is checked here. */
export class LiveSocketAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly origin: string,
  ) {
    super(app);
  }

  override createIOServer(port: number | undefined, options?: ServerOptions): Server {
    return super.createIOServer(port, {
      ...options,
      serveClient: false,
      cors: { origin: this.origin, credentials: true },
      allowRequest: (request, decide) => decide(null, request.headers.origin === this.origin),
    } as ServerOptions);
  }
}
