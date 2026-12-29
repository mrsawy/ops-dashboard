import { ValidationPipe, type INestApplication, type ValidationError } from '@nestjs/common';
import { ValidationFailedError } from '@/common/errors/common.errors';
import { AllExceptionsFilter } from '@/common/http/all-exceptions.filter';
import { DataEnvelopeInterceptor } from '@/common/http/data-envelope.interceptor';
import { EnvService } from '@/config/env.service';
import { LiveSocketAdapter } from '@/core/realtime/live-socket.adapter';

const messagesOf = (errors: ValidationError[]): string[] =>
  errors.flatMap(({ constraints, children }) => [
    ...Object.values(constraints ?? {}),
    ...messagesOf(children ?? []),
  ]);

/** Used by main.ts and by the tests, so both run the same application. */
export function configureApp(app: INestApplication): void {
  const origin = app.get(EnvService).get('WEB_ORIGIN');
  app.enableCors({
    origin,
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    exposedHeaders: ['Content-Disposition'],
    maxAge: 600,
  });
  app.use(
    (_: unknown, response: { setHeader(name: string, value: string): void }, next: () => void) => {
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
  );
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors) => new ValidationFailedError(messagesOf(errors)),
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new DataEnvelopeInterceptor());
  app.useWebSocketAdapter(new LiveSocketAdapter(app, origin));
  app.enableShutdownHooks();
}
