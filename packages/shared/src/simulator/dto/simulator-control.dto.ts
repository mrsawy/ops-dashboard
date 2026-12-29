import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { RequestStatus } from '../../requests/enums/request-status.enum.js';

export class StepSimulatorDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  ticks: number = 1;
}

/** Moves one request on as the simulator would, for tests that need a certain event. */
export class SimulateTransitionDto {
  @IsString()
  requestId: string;

  @IsEnum(RequestStatus)
  status: RequestStatus;
}
