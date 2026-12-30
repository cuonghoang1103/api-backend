#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
awk '/^  catalog:/{copy=1} /^networks:/{copy=0; sub(/catalog:/,"reader:",block); printf "%s",block} copy{block=block $0 ORS} {print}' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c91a config -q
docker compose -p dkp-c91a up -d --pull never --no-build
docker compose -p dkp-c91a ps
docker exec dkp-c91a-reader-1 getent hosts catalog
