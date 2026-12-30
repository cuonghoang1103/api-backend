#!/usr/bin/env bash
set -eu
cat rules/day
docker exec dkp-c73a-app cat /rules/day || true
docker rm -f dkp-c73a-app
docker run -d --name dkp-c73a-app --label dkp.lab=c73a -v "$PWD/rules:/rules:ro" alpine:3.20 sleep 1d
echo newer > rules/next
mv rules/next rules/day
docker exec dkp-c73a-app cat /rules/day
