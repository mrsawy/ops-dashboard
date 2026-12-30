# One file for both apps. Targets: `dev` (used by npm run dev), `api` and `web`.
ARG NODE_IMAGE=node:24-alpine

FROM ${NODE_IMAGE} AS dev
RUN npm install --global pnpm@12.15.0 && npm cache clean --force
WORKDIR /repo

FROM dev AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
# The cache keeps what was downloaded, also when the build is interrupted.
RUN --mount=type=cache,id=ops-pnpm-store,target=/pnpm-store \
  pnpm install --frozen-lockfile --store-dir /pnpm-store --package-import-method copy
COPY packages packages
RUN pnpm build:shared

FROM build AS build-api
COPY apps/api apps/api
RUN --mount=type=cache,id=ops-pnpm-store,target=/pnpm-store \
  pnpm --filter @ops/api build && \
  pnpm --filter @ops/api deploy --legacy --prod --store-dir /pnpm-store --package-import-method copy /out

FROM build AS build-web
# Part of the browser's code, so it is fixed here and not when the container starts.
ARG NEXT_PUBLIC_API_URL=http://localhost:4125
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1
COPY apps/web apps/web
RUN pnpm --filter @ops/web build

FROM ${NODE_IMAGE} AS api
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build-api /out ./
USER node
EXPOSE 4125
CMD ["node", "dist/src/main.js"]

FROM ${NODE_IMAGE} AS web
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=4132 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build-web /repo/apps/web/.next/standalone ./
COPY --from=build-web /repo/apps/web/.next/static apps/web/.next/static
USER node
EXPOSE 4132
CMD ["node", "apps/web/server.js"]
