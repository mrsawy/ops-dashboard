import { ErrorCode, type RequestStatus } from 'ops-shared';
import { AppError } from '@/common/errors/app.error';

export class RequestNotFoundError extends AppError {
  constructor(id: string) {
    super(ErrorCode.RequestNotFound, 404, `Request ${id} does not exist.`);
  }
}

export class RequestNotPendingError extends AppError {
  constructor(id: string, status: RequestStatus) {
    super(
      ErrorCode.RequestNotPending,
      409,
      `Request ${id} is already ${status}, so it can no longer be cancelled.`,
    );
  }
}

export class InvalidTransitionError extends AppError {
  constructor(from: RequestStatus, to: RequestStatus) {
    super(ErrorCode.RequestNotPending, 409, `A request cannot go from ${from} to ${to}.`);
  }
}
