#!/usr/bin/env bash
set -eu
cat > prod.yaml <<'YAML'
# Chỉ dùng trên máy chủ / Only for the server
x-server: &server
  restart: unless-stopped
  logging:
    driver: json-file
    options: {max-size: "10m", max-file: "3"}

services:
  proxy:
    <<: *server
    mem_limit: 64m
  api:
    <<: *server
    mem_limit: 256m
  cache:
    <<: *server
    mem_limit: 128m
YAML
docker compose -f compose.yaml -f prod.yaml up -d
bash look.sh
