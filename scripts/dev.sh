#!/usr/bin/env bash
# `npm run dev`: gets the image if it is missing, starts the containers, builds ops-shared, runs both apps
# with live reload, checks that they work and shows their logs. Ctrl+C stops the containers.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/docker-common.sh
COMPOSE=(docker compose -f docker-compose.dev.yml)

prepare
echo "Starting: dependencies, ops-shared, API, dashboard. The first time takes a few minutes."
trap '"${COMPOSE[@]}" stop' EXIT
if ! "${COMPOSE[@]}" up --build --detach --wait; then
  "${COMPOSE[@]}" logs --tail 40
  fail "A container did not start. Its last lines are above."
fi
verify
echo "  Ctrl+C stops both."
echo
"${COMPOSE[@]}" logs --follow --tail 5 shared api web
