#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
echo not-a-real-key > dummy
docker run -d --name dkp-c74b-copy --tmpfs /keys:size=1m alpine:3.20 sleep 1d
} >&2
khoi loi
chay 'docker cp dummy dkp-c74b-copy:/keys/token; echo "exit=$?"'
chay 'docker exec dkp-c74b-copy ls /keys/token'
chay 'docker diff dkp-c74b-copy'
im 'docker rm -f dkp-c74b-copy'
hoc
