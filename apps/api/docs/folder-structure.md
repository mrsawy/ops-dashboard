# api: folder structure

```text
apps/api/
  src/
    main.ts  app.module.ts
    config/                   environment schema and typed reader
    common/                   errors, HTTP plumbing, seeded random numbers
    core/session/             session tokens: sign, check, revoke
    core/realtime/            event stream and Socket.IO gateway
    auth/  users/  requests/  providers/  simulator/  health/
  test/                       every spec, grouped as in src/
```

## Inside a feature

```text
<feature>.module.ts
domain/                       errors, policies, types: no Nest, no I/O
application/services/         use cases
mappers/                      stored shape to response shape
persistence/                  repositories/ (in memory) and seed/
controllers/                  http/ and guards/: no business logic
```

## Rules

- Features use each other only through what their module exports, without cycles. Nothing imports `auth`.
- Guards are global: a route is private unless marked `@Public()`.
- Every change to a request or provider goes through one service, which raises the version and sends the event.
- Request DTOs are in `packages/shared/src/*/dto`.
- File names are kebab-case and end in their role: `*.service.ts`, `*.policy.ts`, `*.guard.ts`.
