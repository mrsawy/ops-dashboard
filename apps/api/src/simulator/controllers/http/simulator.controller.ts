import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { SimulateTransitionDto, StepSimulatorDto } from 'ops-shared/dto';
import { Public } from '@/common/http/access.decorator';
import { LiveEventsGateway } from '@/core/realtime/live-events.gateway';
import { SimulatorService } from '@/simulator/application/services/simulator.service';
import { TestControlsGuard } from '@/simulator/controllers/guards/test-controls.guard';

/** Lets automated tests decide what happens and when. */
@Public()
@UseGuards(TestControlsGuard)
@Controller('simulator')
export class SimulatorController {
  constructor(
    private readonly simulator: SimulatorService,
    private readonly gateway: LiveEventsGateway,
  ) {}

  @Post('pause')
  @HttpCode(204)
  pause(): void {
    this.simulator.pause();
  }

  @Post('resume')
  @HttpCode(204)
  resume(): void {
    this.simulator.resume();
  }

  @Post('reset')
  @HttpCode(204)
  reset(): void {
    this.simulator.reset();
  }

  @Post('step')
  @HttpCode(204)
  step(@Body() { ticks }: StepSimulatorDto): void {
    this.simulator.step(ticks);
  }

  @Post('transition')
  @HttpCode(204)
  transition(@Body() { requestId, status }: SimulateTransitionDto): void {
    this.simulator.transition(requestId, status);
  }

  @Post('drop-connections')
  @HttpCode(204)
  dropConnections(): void {
    this.gateway.dropConnections();
  }
}
