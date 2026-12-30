#!/usr/bin/env bash
set -eu
sed 's/migrate: {condition: service_started}/migrate: {condition: service_completed_successfully}/;s/condition: service_started/condition: service_healthy/; /^  api:$/,/^  nginx:$/s/networks: \[front\]/networks: [front, back]/' compose.yaml > edited
cat edited > compose.yaml
sed 's|3000/;|3000;|g' conf/site.conf > edited
cat edited > conf/site.conf
docker compose --project-name dkp-c105a up -d --pull never --no-build --wait
docker compose --project-name dkp-c105a exec -T nginx nginx -t
for i in {1..15}; do
  if curl -fsS http://127.0.0.1:28105/api/health 2>/dev/null | grep -qx v1; then break; fi
  sleep 1
done
curl -fsS http://127.0.0.1:28105/api/add
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28105/api/count | grep -qx 1; then break; fi
  sleep 1
done
