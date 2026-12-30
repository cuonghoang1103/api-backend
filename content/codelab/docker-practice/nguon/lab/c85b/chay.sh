#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c85b dkp-c85b-left
docker network create --label dkp.lab=c85b dkp-c85b-right
docker run --label dkp.lab=c85b --name dkp-c85b-job -d --network dkp-c85b-left alpine:3.20 sleep 1d
docker run --label dkp.lab=c85b --name dkp-c85b-queue -d --network dkp-c85b-right alpine:3.20 sleep 1d
khoi loi
chay 'docker exec dkp-c85b-job sh -c '\''getent hosts dkp-c85b-queue >/dev/null'\'''
chay 'echo "status=$?"'
chay 'docker inspect dkp-c85b-job dkp-c85b-queue -f '\''{{.Name}} {{.HostConfig.NetworkMode}}'\'''
im 'docker rm -f dkp-c85b-job dkp-c85b-queue'
im 'docker network rm dkp-c85b-left dkp-c85b-right'
hoc
