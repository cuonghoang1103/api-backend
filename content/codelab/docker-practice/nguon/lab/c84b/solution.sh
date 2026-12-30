#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c84b --name dkp-c84b-client -d --network dkp-c84b-net --add-host dkp-c84b-host:host-gateway alpine:3.20 sleep 1d
docker exec dkp-c84b-client grep dkp-c84b-host /etc/hosts > mapping.txt
