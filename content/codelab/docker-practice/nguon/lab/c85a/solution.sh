#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c85a --name dkp-c85a-view -d --network container:dkp-c85a-svc alpine:3.20 sleep 1d
docker exec dkp-c85a-view netstat -lnt | grep ':8123 ' > socket.txt
cat socket.txt
