import type { OnModuleDestroy } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, type OnGatewayInit } from '@nestjs/websockets';
import { LIVE_EVENT, SOCKET_UNAUTHENTICATED } from 'ops-shared';
import { Subscription } from 'rxjs';
import type { Server, Socket } from 'socket.io';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import { readSessionCookie } from '@/core/session/session-cookie.util';
import { SessionTokenService } from '@/core/session/session-token.service';

const roomOf = (tokenId: string) => `session:${tokenId}`;
/** The longest delay a Node timer can hold. */
const MAX_TIMER_MS = 2 ** 31 - 1;

/** Sends live events to signed-in browsers. A socket never outlives the session that opened it. */
@WebSocketGateway()
export class LiveEventsGateway implements OnGatewayInit<Server>, OnModuleDestroy {
  @WebSocketServer()
  private readonly server: Server;
  private readonly subscriptions = new Subscription();

  constructor(
    private readonly events: LiveEventsService,
    private readonly tokens: SessionTokenService,
  ) {}

  afterInit(server: Server): void {
    server.use((socket, next) => {
      this.admit(socket).then(
        (isAdmitted) => next(isAdmitted ? undefined : new Error(SOCKET_UNAUTHENTICATED)),
        next,
      );
    });
    this.subscriptions.add(
      this.events.events$.subscribe((event) => server.emit(LIVE_EVENT, event)),
    );
    this.subscriptions.add(
      this.tokens.revoked$.subscribe((id) => server.in(roomOf(id)).disconnectSockets(true)),
    );
  }

  onModuleDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /** Drops every connection, so that a test can watch the browser come back. */
  dropConnections(): void {
    // Closing the transport looks like a lost network, so clients reconnect by themselves.
    for (const socket of this.server.sockets.sockets.values()) socket.conn.close();
  }

  private async admit(socket: Socket): Promise<boolean> {
    const token = await this.tokens.verify(readSessionCookie(socket.handshake.headers.cookie));
    if (!token) return false;
    await socket.join(roomOf(token.tokenId));
    const remaining = Math.min(token.expiresAt.getTime() - Date.now(), MAX_TIMER_MS);
    const timer = setTimeout(() => socket.disconnect(true), remaining);
    socket.on('disconnect', () => clearTimeout(timer));
    return true;
  }
}
