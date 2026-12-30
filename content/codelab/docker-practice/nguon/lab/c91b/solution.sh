#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker inspect dkp-c91b-book-1 -f '{{.Id}}' > old.txt
docker compose -p dkp-c91b up -d --pull never --no-build --force-recreate
docker exec dkp-c91b-book-1 cat /data/state
docker exec dkp-c91b-book-1 sh -c 'echo closed >> /data/state'
