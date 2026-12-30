#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c74a --name dkp-c74a-print -d --read-only --memory 96m --tmpfs /work:size=16m,mode=1777 -u 1001 alpine:3.20 sleep 1d
docker exec dkp-c74a-print sh -c 'echo ready > /work/job'
docker exec dkp-c74a-print touch /etc/job || true
