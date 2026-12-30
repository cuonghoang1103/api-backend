#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
ZONE=east docker compose -p dkp-c94a config
sed 's/echo [$]ZONE/echo $$ZONE/' compose.yaml > next.yaml
mv next.yaml compose.yaml
ZONE=east docker compose -p dkp-c94a up -d --pull never --no-build
docker wait dkp-c94a-job-1
docker logs dkp-c94a-job-1 > zone.txt
