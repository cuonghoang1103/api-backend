#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c73a --name dkp-c73a-reader -d -v "$PWD/rules:/rules:ro" alpine:3.20 sleep 1d
docker exec dkp-c73a-reader cat /rules/day
echo new > rules/next
mv rules/next rules/day
docker exec dkp-c73a-reader cat /rules/day
