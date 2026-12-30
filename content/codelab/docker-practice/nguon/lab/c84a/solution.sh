#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c84a --name dkp-c84a-side -d --network container:dkp-c84a-agent alpine:3.20 sleep 1d
docker exec dkp-c84a-side netstat -lnt
docker exec dkp-c84a-side wget -qO- http://127.0.0.1:9000/ > metrics.txt
