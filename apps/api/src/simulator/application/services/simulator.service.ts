import {
  Injectable,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ProviderStatus, RequestStatus, type Coordinates, type LiveEvent } from 'ops-shared';
import { randomPlace } from '@/common/random/london';
import { SeededRandom } from '@/common/random/seeded-random';
import { EnvService } from '@/config/env.service';
import { LiveEventsService } from '@/core/realtime/live-events.service';
import { ProvidersService } from '@/providers/application/services/providers.service';
import { ProviderRepository } from '@/providers/persistence/repositories/provider.repository';
import { SILENT_PROVIDER_ID } from '@/providers/persistence/seed/providers.seed';
import { RequestTransitionsService } from '@/requests/application/services/request-transitions.service';
import type { RequestRecord } from '@/requests/domain/types/request-record.type';
import { RequestRepository } from '@/requests/persistence/repositories/request.repository';
import { hasArrived, stepTowards } from '@/simulator/domain/movement.policy';

/** Each provider reports once in this many ticks, so a third of them move on each tick. */
const TICKS_PER_REPORT = 3;
const TICKS_PER_TRANSITION = 5;
const TICKS_PER_DUPLICATE = 7;
const TICKS_PER_OUTDATED = 11;
/** Events kept so that an old one can be sent again. */
const HISTORY_SIZE = 200;
/** How far back an outdated event lies: far enough that its entity has changed since. */
const OUTDATED_AGE = 60;

/**
 * Plays the world outside: providers drive, accept and finish jobs. The same seed gives the same
 * run. Now and then it repeats an event or sends an old one, as real networks do.
 */
@Injectable()
export class SimulatorService implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | undefined;
  private random: SeededRandom;
  private tickNumber = 0;
  private readonly targets = new Map<string, Coordinates>();
  private readonly history: LiveEvent[] = [];
  private isReplaying = false;

  constructor(
    private readonly env: EnvService,
    private readonly events: LiveEventsService,
    private readonly providers: ProvidersService,
    private readonly transitions: RequestTransitionsService,
    private readonly requestRepository: RequestRepository,
    private readonly providerRepository: ProviderRepository,
  ) {
    this.random = this.createRandom();
    this.events.events$.subscribe((event) => {
      if (this.isReplaying) return;
      this.history.push(event);
      if (this.history.length > HISTORY_SIZE) this.history.shift();
    });
  }

  onApplicationBootstrap(): void {
    if (this.env.get('SIMULATOR_ENABLED')) this.resume();
  }

  onApplicationShutdown(): void {
    this.pause();
  }

  resume(): void {
    this.timer ??= setInterval(() => this.tick(), this.env.get('SIMULATOR_TICK_MS'));
  }

  pause(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  /** Back to the seed data, with the same events ahead as on the first run. */
  reset(): void {
    this.requestRepository.reset();
    this.providerRepository.reset();
    this.random = this.createRandom();
    this.tickNumber = 0;
    this.targets.clear();
    this.history.length = 0;
  }

  step(ticks: number): void {
    for (let count = 0; count < ticks; count += 1) this.tick();
  }

  /** Moves one request on, choosing a provider when it is accepted. */
  transition(requestId: string, status: RequestStatus): void {
    if (status !== RequestStatus.Accepted) {
      this.transitions.moveTo(requestId, status);
      return;
    }
    const provider = this.pickAvailableProvider();
    if (provider) this.transitions.accept(requestId, provider);
  }

  private tick(): void {
    this.tickNumber += 1;
    this.moveProviders();
    if (this.tickNumber % TICKS_PER_TRANSITION === 0) this.changeOneRequest();
    if (this.tickNumber % TICKS_PER_DUPLICATE === 0) this.replay(this.history.at(-1));
    if (this.tickNumber % TICKS_PER_OUTDATED === 0) this.replay(this.history.at(-OUTDATED_AGE));
  }

  private moveProviders(): void {
    this.providers.list().forEach(({ id, status, location }, index) => {
      const isDue = index % TICKS_PER_REPORT === this.tickNumber % TICKS_PER_REPORT;
      if (!isDue || status === ProviderStatus.Offline || id === SILENT_PROVIDER_ID) return;
      let target = this.targets.get(id);
      if (!target || hasArrived(location, target)) {
        target = randomPlace(this.random);
        this.targets.set(id, target);
      }
      this.providers.reportLocation(id, stepTowards(location, target));
    });
  }

  /** Accepts and finishes in turn, so the number of accepted requests stays about the same. */
  private changeOneRequest(): void {
    const isAccepting = (this.tickNumber / TICKS_PER_TRANSITION) % 2 === 1;
    if (isAccepting) {
      const request = this.pickRequest(({ status }) => status === RequestStatus.Pending);
      if (request) this.transition(request.id, RequestStatus.Accepted);
      return;
    }
    const request = this.pickRequest(
      ({ status, providerId }) =>
        status === RequestStatus.Accepted && providerId !== SILENT_PROVIDER_ID,
    );
    if (!request) return;
    const isCancelled = this.random.next() < 0.15;
    this.transition(request.id, isCancelled ? RequestStatus.Cancelled : RequestStatus.Completed);
  }

  private pickRequest(matches: (request: RequestRecord) => boolean): RequestRecord | undefined {
    const candidates = this.requestRepository.findAll().filter(matches);
    return candidates.length > 0 ? this.random.pick(candidates) : undefined;
  }

  private pickAvailableProvider(): string | undefined {
    const free = this.providers.list().filter(({ status }) => status === ProviderStatus.Available);
    return free.length > 0 ? this.random.pick(free).id : undefined;
  }

  private replay(event: LiveEvent | undefined): void {
    if (!event) return;
    this.isReplaying = true;
    this.events.replay(event);
    this.isReplaying = false;
  }

  private createRandom(): SeededRandom {
    return new SeededRandom(this.env.get('SIMULATOR_SEED') + 2);
  }
}
