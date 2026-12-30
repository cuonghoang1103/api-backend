#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
sed 's/depends_on: \[source\]/depends_on: {source: {condition: service_healthy}}/' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c93a up -d --pull never --no-build
docker compose -p dkp-c93a ps
