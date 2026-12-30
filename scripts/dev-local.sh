#!/usr/bin/env bash
# `npm run dev:local`: the same as `npm run dev`, without Docker. Ctrl+C stops everything.
set -euo pipefail
cd "$(dirname "$0")/.."

# pnpm need not be installed: npx runs the version that package.json pins.
PNPM=(npx --yes "$(node -p 'require("./package.json").packageManager')")

node scripts/env-init.mjs
"${PNPM[@]}" install --frozen-lockfile
echo "Building ops-shared"
"${PNPM[@]}" build:shared

echo "Dashboard: http://localhost:4132   API: http://localhost:4125"
exec "${PNPM[@]}" --parallel --filter ops-shared --filter @ops/api --filter @ops/web dev
