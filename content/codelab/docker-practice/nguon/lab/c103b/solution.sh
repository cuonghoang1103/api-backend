#!/usr/bin/env bash
set -eu
cat > probe.js <<'END_FILE'
fetch('http://127.0.0.1:3000/health')
  .then(r=>process.exit(r.ok?0:1))
  .catch(()=>process.exit(1))
END_FILE
sed 's|"curl".*health"|"node", "/app/probe.js"|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c103b up -d --pull never --no-build
for i in {1..20}; do
  if docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -qx unhealthy; then break; fi
  sleep 1
done
docker compose --project-name dkp-c103b exec -T api touch /ready
for i in {1..20}; do
  if docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -qx healthy; then break; fi
  sleep 1
done
