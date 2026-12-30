#!/usr/bin/env bash
set -eu
cat > compose.prod.yaml <<'YAML'
services:
  web:
    ports: !override
      - "127.0.0.1:28352:80"
YAML
docker compose -f compose.yaml -f compose.prod.yaml config > prod.txt
grep -E 'MODE|LOG_LEVEL|published' prod.txt
docker compose -f compose.yaml -f compose.prod.yaml up -d
sleep 1
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28352
