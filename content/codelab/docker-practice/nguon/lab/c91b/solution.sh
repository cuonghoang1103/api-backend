#!/usr/bin/env bash
set -eu
cd dkp-c91b-copy
docker compose exec db ls -A /data
docker volume ls --filter name=dkp-c91b
docker compose down -v -t 1
{ echo 'name: dkp-c91b-shop'; echo; cat compose.yaml; } > new.yaml
mv new.yaml compose.yaml
docker compose up -d
docker compose exec db cat /data/orders.txt
