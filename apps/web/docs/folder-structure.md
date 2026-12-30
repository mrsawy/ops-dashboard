# web: folder structure

```text
apps/web/
  e2e/                        Playwright tests
  src/
    proxy.ts                  sends visitors without a session cookie to /login
    app/                      routes only: each connects a path to one view
    features/
      common/auth/            sign-in and sign-out
      operations/requests/    counts, table, details, cancel, export
      operations/providers/   live map and provider list
      operations/shell/       menu, header, connection state
    shared/                   plumbing with no business meaning
      api/                    the one HTTP client and ApiError
      query/                  TanStack Query setup, useApiQuery, useApiMutation
      realtime/               socket, live events, version check
      access/                 session and roles
      ui/                     shadcn/ (generated), composed/ (made here)
      theme/                  colours, light and dark
      hooks/  utils/  testing/
    __tests__/structure.test.ts
```

## Inside a feature

```text
views/<view>/<view>.view.tsx  the page, with __sections/ and __components/ used only by it
components/                   used by several views
hooks/                        use-*.hook.ts
api/                          *.action.ts: private, the only callers of apiClient
types/  utils/  keys.ts
__tests__/  __mocks__/
index.ts                      public: hooks, types and views. Marks the client boundary for Next
```

## Rules

- Data flows view → hook → action → `apiClient` → API.
- Features use each other only through `index.ts`, without cycles. Only `app/` imports `auth`.
- `shared/` never imports a feature. UI libraries are imported only in `shared/ui`.
- DTOs come from `ops-shared/dto` with `import type`, so no decorators reach the browser.
- File names are kebab-case, unique, and end in their role. Tests are in `__tests__/`.

Enforced by `eslint.config.mjs` and `src/__tests__/structure.test.ts`.
