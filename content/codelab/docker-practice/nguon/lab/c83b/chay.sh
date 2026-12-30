#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c83b dkp-c83b-probe
docker run --label dkp.lab=c83b --name dkp-c83b-search -d --network dkp-c83b-probe alpine:3.20 httpd -f -p 127.0.0.1:9000
docker run --label dkp.lab=c83b --name dkp-c83b-peer -d --network dkp-c83b-probe alpine:3.20 sleep 1d
khoi loi
chay 'docker exec dkp-c83b-peer sh -c '\''getent hosts dkp-c83b-search >/dev/null && echo resolved'\'''
chay 'docker exec dkp-c83b-search netstat -lnt'
chay 'docker exec dkp-c83b-peer sh -c '\''wget -qO- -T 2 http://dkp-c83b-search:9000/ 2>/dev/null || echo failed'\'''
im 'docker rm -f dkp-c83b-search dkp-c83b-peer'
im 'docker network rm dkp-c83b-probe'
hoc
