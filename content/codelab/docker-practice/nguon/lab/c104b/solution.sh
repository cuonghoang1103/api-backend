#!/usr/bin/env bash
set -eu
sed 's|HOSTNAME: web|HOSTNAME: 0.0.0.0|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c104b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c104b exec -T web wget -qO- http://127.0.0.1:3000 >/dev/null; then break; fi
  sleep 1
done
