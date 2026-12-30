#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
sed '/^  probe:/a\
    profiles: [tools]
' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c94b config --services > base.txt
docker compose -p dkp-c94b --profile tools up -d --pull never --no-build
docker compose -p dkp-c94b --profile tools ps
