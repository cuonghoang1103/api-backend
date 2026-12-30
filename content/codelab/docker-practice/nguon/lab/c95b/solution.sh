#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker compose -p dkp-c95b -f base.yaml -f prod.yaml config
cat > prod.yaml <<'YAML'
services:
  worker:
    ports: !reset []
    environment: !reset {}
YAML
docker compose -p dkp-c95b -f base.yaml -f prod.yaml config > release.yaml
