#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c83a --name dkp-c83a-v2 -d --network dkp-c83a-net --network-alias dkp-c83a-report alpine:3.20 sleep 1d
docker exec dkp-c83a-client getent hosts dkp-c83a-report
docker exec dkp-c83a-client getent hosts dkp-c83a-v2
