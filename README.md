# Service Request Operations Dashboard

An admin dashboard for a service request platform. Operations staff can monitor requests, follow
providers on a live map and cancel pending requests. Assessment FE-ASMT-001.

- **Dashboard** (`apps/web`): Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query and Table, Leaflet
- **Mock API** (`apps/api`): NestJS with in-memory data, Socket.IO and an event simulator
- **Contracts** (`packages/shared`): types, enums and request DTOs used by both

All data is made up.

## Run it

Needs Node.js 22 or newer (which brings npm) and Docker (optional). On Windows, also [Git for Windows](https://git-scm.com), whose bash runs the scripts.

```sh
npm run dev
```

That is the only command, and you do not need pnpm: the containers install the dependencies. Without
Docker, use `npm run dev:local` instead, which installs them on your machine first.

The project is still a pnpm workspace, so do not run `npm install`. Where pnpm is needed outside Docker,
`npx` downloads the version pinned in `package.json`.

Open <http://localhost:4132>. The sign-in form is already filled in.

| Role             | Email             | Password           |
| ---------------- | ----------------- | ------------------ |
| Operations admin | `admin@ops.test`  | `admin-demo-1234`  |
| Read-only viewer | `viewer@ops.test` | `viewer-demo-1234` |

`npm run dev` downloads the Node image if it is missing, starts the containers, installs dependencies,
builds `ops-shared`, starts both apps with live reload, and checks that the pages and sign-in work
before it says so. The first run takes a few minutes.

Ports 4132 and 4125 must be free. Use `localhost`, not `127.0.0.1`: the session cookie belongs to the host name.

| Command               | What it does                                                                 |
| --------------------- | ---------------------------------------------------------------------------- |
| `npm run dev:down`    | Removes the containers of `npm run dev`                                      |
| `npm run docker:up`   | Builds and starts the production version of both apps in Docker              |
| `npm run docker:down` | Stops it                                                                     |
| `npm run env:init`    | Creates the `.env` files. The `dev` and `docker:up` commands do this for you |

### Tests and checks

These run on your machine and use pnpm. Install the dependencies once, then run what you need:

```sh
npx pnpm@12.15.0 install
npx pnpm@12.15.0 test
```

| After `npx pnpm@12.15.0`            | What it does                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `test`                              | Unit, component and API tests (Vitest)                                          |
| `test:e2e`                          | Builds both apps and runs the browser tests (Playwright) on ports 4232 and 4225 |
| `lint`, `typecheck`, `format:check` | Static checks, one at a time                                                    |

The first browser test run needs `npx pnpm@12.15.0 --filter @ops/web exec playwright install chromium`.

### Environment

`.env.example` in each app lists every variable. `JWT_SECRET` is required and the API does not start
without it; `npm run env:init` writes a random one. Useful to try: `SESSION_TTL_SECONDS=30` in
`apps/api/.env` shows an expiring session.

## What to look at

- **Requests:** search, status filter, sorting and paging happen in the API and live in the address, so any view can be shared or reloaded.
- **Cancelling:** open a pending request as the admin. The page changes at once and goes back if the API refuses.
- **Live operations:** 25 providers move across London. Orla Byrne is on a job but never reports, so her location is stale.
- **Lost connection:** set the browser to offline, or stop the API, and watch the header. After it returns, everything is loaded again.

## Architecture

```
Browser
  |-- pages ------------> Next.js :4132
  |-- REST -------------> NestJS  :4125 --> in-memory data
  `-- Socket.IO --------> NestJS  :4125        ^        |
                                           simulator  events
```

**The browser calls NestJS directly.** The data is live or belongs to one user, so Next.js's shared
cache would not help, and a proxy would only add a step. An endpoint that does suit caching can move
behind a Next route handler by changing one `*.action.ts` file.

**One path for every change.** The admin and the simulator use the same service. It checks that the
change is allowed, raises the version, saves and sends the event, so the API and events cannot disagree.

**Folder structure.** Code is grouped by feature, and a feature is used only through its `index.ts`.
ESLint and a structure test enforce this. See [web](apps/web/docs/folder-structure.md) and
[API](apps/api/docs/folder-structure.md).

### Endpoints

| Method | Path                                               | Answers besides 200 |
| ------ | -------------------------------------------------- | ------------------- |
| POST   | `/auth/login`                                      | 400, 401            |
| GET    | `/auth/me`                                         | 401                 |
| POST   | `/auth/logout`                                     | 204, 401            |
| GET    | `/requests?search&status&sort&order&page&pageSize` | 400, 401            |
| GET    | `/requests/summary`                                | 401                 |
| GET    | `/requests/export` (CSV of all matching rows)      | 400, 401            |
| GET    | `/requests/:id`                                    | 401, 404            |
| POST   | `/requests/:id/cancel`                             | 401, 403, 404, 409  |
| GET    | `/providers`                                       | 401                 |

Success is `{ data }`, lists add `{ meta }`, and errors are `{ error: { code, message } }`.
`/simulator/*` exists for tests only and answers 404 unless `ENABLE_TEST_CONTROLS=true`.

## Synchronization

Every request and provider has a **version** that rises with each change. It is in every API answer and every event.

1. **Duplicates and old events.** An event counts only if its version is higher than the newest one seen for that entity. The simulator sends duplicates and old events on purpose.
2. **Slow answers.** API answers go through the same check, so one that was overtaken by an event cannot put old data back.
3. **No gaps.** An event carries every field that can change, so a client that missed one is complete again after the next.
4. **Lists and counts.** An event changes visible rows at once. Since it can also move a request to another page or filter, lists and counts are refetched at most every 2 seconds.
5. **Reconnecting.** The client listens first and refetches everything second. The version check makes the overlap harmless.
6. **API restarts.** Versions start from the clock, so they keep rising although the data is reset.

**Optimistic changes.** Cancelling and signing out show their result immediately. A cancellation keeps
the old version number until the server confirms it, so any real event wins over it. On failure the page
returns to the state the server last confirmed, not to a copy that may be out of date. Signing in is not
optimistic, because the user and role are unknown until the API answers.

## Security

| Topic         | Here                                                                                                        | In production                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Session       | JWT in an `httpOnly`, `SameSite=Lax` cookie, 30 minutes. Never visible to scripts                           | `Secure` (on by default, off for local HTTP), `__Host-` prefix or a shared parent domain, short access tokens with rotating refresh tokens |
| Sign-out      | The token is refused from then on, and its sockets are closed                                               | The same list in Redis, shared by all servers                                                                                              |
| CSRF          | `Origin` check on every change, plus a token tied to the session, sent in a header                          | The same                                                                                                                                   |
| Authorization | Guards in the API for every route; the role is read from the user, not the token. The UI only hides buttons | The same, plus rules per organization or region, and an audit log                                                                          |
| Socket        | Session and `Origin` are checked when connecting; it closes when the session ends                           | The same, with limits per user                                                                                                             |
| Passwords     | Hashed with scrypt; same answer and effort for unknown addresses                                            | An identity provider with MFA, and rate limiting on sign-in                                                                                |
| Secrets       | `JWT_SECRET` comes from an ignored `.env` file                                                              | A secret manager, with key rotation                                                                                                        |
| CSV           | Values that a spreadsheet would run as a formula are made harmless                                          | The same                                                                                                                                   |

The test accounts on the sign-in page are read by the Next.js server and shown only when `DEMO_LOGIN=true`.

## Tests

| Requirement                                  | Where                                                                                           |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Filtering, pagination, error recovery        | `request-dashboard.view.test.tsx`, `requests-list.spec.ts`                                      |
| Cancellation: allowed, unauthorized, invalid | `cancel-request.spec.ts` (API), `cancel-request.test.tsx` (optimistic change and rollback)      |
| Duplicate and outdated events                | `version-store.test.ts`, `live-requests.test.tsx`, `simulator.spec.ts`                          |
| Critical flow in a browser                   | `e2e/cancel-request.spec.ts`                                                                    |
| Also in a browser                            | Viewer limits, ended session, live changes, reconnecting, map, accessibility (axe), phone width |

## Changing the theme

The theme is plain black and white, with the standard shadcn variables in
`apps/web/src/shared/theme/theme.css`. In `apps/web`, run
`npx shadcn@latest add https://tweakcn.com/r/themes/<name>.json`, or paste an export from
[tweakcn](https://tweakcn.com). Status colours are in `status-colors.css` and stay as they are.

## Assumptions and limits

- Data is in memory: restarting the API resets it, and only one API process can run.
- The simulator creates no new requests. Pending ones run out after about 40 minutes; restart the API to begin again.
- An admin may cancel only pending requests. The simulator may also cancel accepted ones.
- Both roles may export CSV.
- Stale locations compare the server's time with the browser's clock, so a wrong clock shows wrong ages.
- The map background comes from OpenStreetMap and needs internet access. Without it, the markers and list still work.
- Sign-in has no rate limit.
- On Linux, `npm run dev` leaves build folders owned by root. `npm run dev:local` does not.

Every functional requirement is covered. Optional extras included: WebSocket transport, marker
clustering, a status chart, CSV export, Docker and CI.

## AI tools

I used **Claude Code** (Anthropic) as a development tool. I made the main product and architecture
decisions; it explained the options, then wrote the code, tests and documentation to a plan I had approved.

### How we worked

1. **Questions first.** Before any code, Claude put 31 design and setup questions to me, each with options, their trade-offs and usually a recommendation. I chose the answer to each one.
2. **Then a plan.** My answers became a written plan. I changed its data flow, mutations, UI and folder structure before approving it.
3. **Then the build.** Claude worked through the plan in phases, choosing smaller implementation details within it.
4. **Checks.** Lint, type checks, unit, API and browser tests run in CI on every push.

| Role         | Me                                                           | Claude Code                                 |
| ------------ | ------------------------------------------------------------ | ------------------------------------------- |
| Architecture | Chose the backend, data flow, security and folder structure  | Explained options and trade-offs            |
| Product      | Chose the pages, permissions display, theme, data and extras | Suggested defaults                          |
| Code         | Set the standards, based on the structure of another project | Wrote the code to those standards           |
| Tests        | Chose the tools and approved the test plan                   | Wrote and ran the tests, and fixed failures |

### Where I chose differently

I did not simply accept the recommendations. These choices shaped the project most:

| Topic             | Claude recommended                  | I chose                                                            |
| ----------------- | ----------------------------------- | ------------------------------------------------------------------ |
| Backend           | One custom server inside Next.js    | A separate NestJS API                                              |
| Live updates      | Server-sent events, then plain `ws` | WebSocket with Socket.IO                                           |
| Browser to API    | A proxy through Next.js             | Direct calls: the data is live, so Next.js caching adds nothing    |
| Changes in the UI | Wait for the server                 | Optimistic: update at once, confirm on success, roll back on error |
| Session           | Opaque ID in a cookie               | Signed JWT in an httpOnly cookie                                   |
| JWT secret        | A fallback value for development    | Always required: the API does not start without it                 |
| CSRF              | `Origin` check only                 | `Origin` check and a CSRF token                                    |
| Validation        | Shared Zod schemas                  | NestJS DTOs with shared types                                      |
| Test data         | 60 requests, 8 providers            | 500 requests, 25 providers                                         |
