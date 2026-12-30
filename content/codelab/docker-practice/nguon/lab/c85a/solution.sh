#!/usr/bin/env bash
set -eu
docker exec dkp-c85a-app curl -sS -m 3 "$(cat url.txt)" || true
docker network connect dkp-c85a-shop dkp-c85a-api
docker exec dkp-c85a-app curl -sS -m 3 "$(cat url.txt)" || true
docker exec dkp-c85a-api netstat -lnt
echo http://dkp-c85a-api:8090 > url.txt
docker exec dkp-c85a-app curl -sS -m 3 "$(cat url.txt)"
