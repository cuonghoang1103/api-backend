#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -x healthy || fail "API chưa khoẻ" "API is unhealthy"
docker inspect dkp-c103b-api-1 -f '{{json .Config.Healthcheck.Test}}' | grep -q '/app/probe.js' || fail "Chưa dùng probe.js" "Use probe.js"
docker compose --project-name dkp-c103b exec -T api node /app/probe.js || fail "Phép kiểm dương thất bại" "Positive test failed"
docker compose --project-name dkp-c103b exec -T api rm /ready || fail "Thiếu /ready" "Missing /ready"
trap 'docker compose --project-name dkp-c103b exec -T api touch /ready' EXIT
if docker compose --project-name dkp-c103b exec -T api node /app/probe.js; then fail "Chưa bắt 503" "Missed 503"; fi
docker compose --project-name dkp-c103b exec -T api touch /ready
trap - EXIT
for i in {1..10}; do
  if docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -qx healthy; then break; fi
  sleep 1
done
docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -x healthy || fail "API chưa phục hồi" "API did not recover"
echo ĐẠT
