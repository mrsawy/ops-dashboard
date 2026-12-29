import {
  Catch,
  HttpException,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { ErrorCode, type ErrorEnvelope } from 'ops-shared';
import { AppError } from '@/common/errors/app.error';
import { NotFoundError } from '@/common/errors/common.errors';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const error = this.toAppError(exception);
    const body: ErrorEnvelope = {
      error: { code: error.code, message: error.message, details: error.details },
    };
    response.status(error.status).json(body);
  }

  private toAppError(exception: unknown): AppError {
    if (exception instanceof AppError) return exception;
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status === 404) return new NotFoundError();
      // Raised by Nest itself, for example for a body that is not valid JSON.
      if (status < 500) return new AppError(ErrorCode.ValidationFailed, status, exception.message);
    }
    this.logger.error(exception instanceof Error ? exception.stack : exception);
    return new AppError(ErrorCode.Internal, 500, 'Something went wrong. Try again.');
  }
}
