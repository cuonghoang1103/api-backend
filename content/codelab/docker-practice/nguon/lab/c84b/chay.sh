#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c84b dkp-c84b-one
docker network create --label dkp.lab=c84b dkp-c84b-two
docker run --label dkp.lab=c84b --name dkp-c84b-app -d --network dkp-c84b-one alpine:3.20 httpd -f -p 127.0.0.1:9000
docker run --label dkp.lab=c84b --name dkp-c84b-tool -d --network dkp-c84b-two alpine:3.20 sleep 1d
khoi loi
chay 'docker inspect dkp-c84b-app dkp-c84b-tool -f '\''{{.Name}} {{.HostConfig.NetworkMode}}'\'''
chay 'docker exec dkp-c84b-app netstat -lnt'
chay 'docker exec dkp-c84b-tool wget -qO- http://127.0.0.1:9000/'
im 'docker rm -f dkp-c84b-app dkp-c84b-tool'
im 'docker network rm dkp-c84b-one dkp-c84b-two'
hoc
