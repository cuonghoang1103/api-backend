#!/usr/bin/env bash
set -eu
sed 's|"curl", "-f"|"wget", "-qO-"|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c123a up -d --pull never --no-build --wait
