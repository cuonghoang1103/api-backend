#!/usr/bin/env bash
set -eu
sed 's|cashe|cache|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c123b exec -T cache ping -c 1 cache
docker compose --project-name dkp-c123b up -d --pull never --no-build worker
for i in {1..20}; do
  if docker logs dkp-c123b-worker-1 | grep -qx connected; then break; fi
  sleep 1
done
