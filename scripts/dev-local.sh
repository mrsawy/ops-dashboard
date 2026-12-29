#!/usr/bin/env bash
# `pnpm dev:local`: the same as `pnpm dev`, without Docker. Ctrl+C stops everything.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/env-init.mjs
echo "Building ops-shared"
pnpm build:shared

echo "Dashboard: http://localhost:3000   API: http://localhost:4000"
exec pnpm --parallel --filter ops-shared --filter @ops/api --filter @ops/web dev
