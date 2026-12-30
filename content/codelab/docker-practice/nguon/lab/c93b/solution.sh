#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
sed 's/\["sh", "-c", "echo bad-input; exit 1"\]/["echo", "loaded"]/' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c93b up -d --pull never --no-build
docker compose -p dkp-c93b ps -a
docker compose -p dkp-c93b up -d --pull never --no-build
docker compose -p dkp-c93b logs --no-color load > runs.txt
