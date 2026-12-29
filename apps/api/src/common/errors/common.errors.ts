import { ErrorCode } from 'ops-shared';
import { AppError } from '@/common/errors/app.error';

export class ValidationFailedError extends AppError {
  constructor(details: string[]) {
    super(ErrorCode.ValidationFailed, 400, 'Some values are not valid.', details);
  }
}

export class UnauthenticatedError extends AppError {
  constructor() {
    super(ErrorCode.Unauthenticated, 401, 'Sign in to continue.');
  }
}

export class ForbiddenError extends AppError {
  constructor() {
    super(ErrorCode.Forbidden, 403, 'Your role does not allow this action.');
  }
}

export class CsrfRejectedError extends AppError {
  constructor() {
    super(ErrorCode.CsrfRejected, 403, 'The request did not come from the dashboard.');
  }
}

export class NotFoundError extends AppError {
  constructor() {
    super(ErrorCode.NotFound, 404, 'This address does not exist.');
  }
}
