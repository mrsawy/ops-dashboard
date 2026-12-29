import {
  StreamableFile,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { PageResult } from '@/common/http/page-result';

/** Every answer with a body is `{ data }`, and a list adds `meta`. */
export class DataEnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((result: unknown) => {
        if (result === undefined || result instanceof StreamableFile) return result;
        if (result instanceof PageResult) return { data: result.items, meta: result.meta };
        return { data: result };
      }),
    );
  }
}
