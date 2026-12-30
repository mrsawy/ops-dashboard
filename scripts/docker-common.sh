# Shared by dev.sh and docker-up.sh.
NODE_IMAGE=node:24-alpine
WEB=http://localhost:4132
API=http://localhost:4125

fail() {
  echo "$1" >&2
  exit 1
}

# Docker runs, the .env files exist and the base image is here, downloaded if it was missing.
prepare() {
  command -v docker >/dev/null || fail "Docker is not installed. Use 'npm run dev:local' to run without it."
  docker info >/dev/null 2>&1 ||
    fail "Docker is not running. Start it and try again, or use 'npm run dev:local' to run without it."
  node scripts/env-init.mjs
  if docker image inspect "$NODE_IMAGE" >/dev/null 2>&1; then
    echo "Image $NODE_IMAGE is already here."
  else
    echo "Downloading image $NODE_IMAGE"
    docker pull "$NODE_IMAGE"
  fi
}

# Asks both apps for real answers, as a browser would. Healthy containers alone do not prove that.
verify() {
  curl -fsS "$API/health" >/dev/null || fail "The API does not answer on $API."
  curl -fsS "$WEB/login" >/dev/null || fail "The dashboard does not answer on $WEB."
  local status
  status=$(curl -sS -o /dev/null -w '%{http_code}' -H "Origin: $WEB" -H 'Content-Type: application/json' \
    -d '{"email":"admin@ops.test","password":"admin-demo-1234"}' "$API/auth/login")
  [ "$status" = 200 ] || fail "Signing in answered $status instead of 200."
  echo
  echo "Everything works."
  echo "  Dashboard  $WEB"
  echo "  API        $API"
}
