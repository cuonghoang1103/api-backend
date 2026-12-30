#!/usr/bin/env bash
set -eu
docker compose ps -a
docker compose logs --tail 2 worker
docker compose config --services
sed 's|cashe|cache|' compose.yaml > compose.new && cat compose.new > compose.yaml
docker compose up -d worker
sleep 1
docker compose logs worker
