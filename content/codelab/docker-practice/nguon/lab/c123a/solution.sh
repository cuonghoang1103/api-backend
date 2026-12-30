#!/usr/bin/env bash
set -eu
docker compose exec -T web wget -qO- http://127.0.0.1:3000/status
docker inspect dkp-c123a-web-1 -f '{{(index .State.Health.Log 0).Output}}'
docker compose exec -T web cat /etc/hosts
sed 's|localhost|127.0.0.1|' compose.yaml > compose.new && cat compose.new > compose.yaml
docker compose up -d --wait
