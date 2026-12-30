#!/usr/bin/env bash
set -eu
sed 's|32mb|32mb, --appendonly, yes, --maxmemory-policy, noeviction|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c102b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c102b exec -T cache redis-cli ping | grep -qx PONG; then break; fi
  sleep 1
done
docker compose --project-name dkp-c102b exec -T cache redis-cli RPUSH jobs 17
docker compose --project-name dkp-c102b up -d --pull never --no-build --force-recreate
for i in {1..20}; do
  if docker compose --project-name dkp-c102b exec -T cache redis-cli ping | grep -qx PONG; then break; fi
  sleep 1
done
