#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
echo sample > dummy
docker run --label dkp.lab=c74b --name dkp-c74b-copy -d --tmpfs /keys:size=1m alpine:3.20 sleep 1d
khoi loi
chay 'docker cp dummy dkp-c74b-copy:/keys/token'
chay 'docker exec dkp-c74b-copy sh -c '\''test -f /keys/token || echo missing'\'''
chay 'docker diff dkp-c74b-copy'
im 'docker rm -f dkp-c74b-copy'
hoc
