#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c84a dkp-c84a-net
docker run --label dkp.lab=c84a --name dkp-c84a-test -d --network dkp-c84a-net alpine:3.20 sh -c 'echo ready > index.html; httpd -f -p 127.0.0.1:9000'
khoi doc
chay 'docker exec dkp-c84a-test grep -w localhost /etc/hosts'
chay 'docker exec dkp-c84a-test netstat -lnt'
khoi doan
chay 'docker run --label dkp.lab=c84a --name dkp-c84a-map --rm --network dkp-c84a-net --add-host host.docker.internal:host-gateway alpine:3.20 grep -c host.docker.internal /etc/hosts'
im 'docker rm -f dkp-c84a-test'
im 'docker network rm dkp-c84a-net'
hoc
