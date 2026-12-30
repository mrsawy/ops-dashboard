#!/usr/bin/env bash
# `npm run docker:up`: builds and starts the production version of both apps, and checks that they work.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/docker-common.sh

prepare
if ! docker compose up --build --detach --wait; then
  docker compose logs --tail 40
  fail "A container did not start. Its last lines are above."
fi
verify
echo "  'npm run docker:down' stops both."
