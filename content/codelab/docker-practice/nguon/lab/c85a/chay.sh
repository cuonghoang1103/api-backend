#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c85a dkp-c85a-net
docker run --label dkp.lab=c85a --name dkp-c85a-worker -d --network dkp-c85a-net alpine:3.20 sleep 1d
docker run --label dkp.lab=c85a --name dkp-c85a-client -d --network dkp-c85a-net alpine:3.20 sleep 1d
khoi doc
chay 'docker exec dkp-c85a-worker netstat -lnt'
chay 'docker exec dkp-c85a-client sh -c '\''getent hosts dkp-c85a-worker >/dev/null && echo resolved'\'''
chay 'docker exec dkp-c85a-client sh -c '\''wget -qO- -T 3 http://dkp-c85a-worker:8123/ 2>/dev/null || echo failed'\'''
khoi doan
chay 'docker exec dkp-c85a-client sh -c '\''time nc -w 3 dkp-c85a-worker 8123 </dev/null 2>/dev/null; echo status=$?'\'''
im 'docker rm -f dkp-c85a-worker dkp-c85a-client'
im 'docker network rm dkp-c85a-net'
hoc
