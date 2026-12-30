#!/usr/bin/env bash
set -eu
docker exec dkp-c84b-app sh -c 'curl -sS "$API_URL"' || true
docker rm -f dkp-c84b-app
docker run -d --name dkp-c84b-app --label dkp.lab=c84b --network dkp-c84b-net -e API_URL=http://dkp-c84b-api nginx:1.27-alpine sleep 1d
docker exec dkp-c84b-app sh -c 'curl -sS "$API_URL"' | grep title
