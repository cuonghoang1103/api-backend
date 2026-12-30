#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker run -d --name dkp-c81a-menu nginx:1.27-alpine
docker network create --label dkp.lab=c81a dkp-c81a-cafe
docker run -d --name dkp-c81a-till --network dkp-c81a-cafe nginx:1.27-alpine
docker network create --label dkp.lab=c81a dkp-c81a-one
docker network create --label dkp.lab=c81a dkp-c81a-two
docker run -d --name dkp-c81a-box --network dkp-c81a-one alpine:3.20 sleep 1d
sleep 1
} >&2
khoi doc
chay "docker inspect dkp-c81a-menu -f '{{.HostConfig.NetworkMode}}'"
chay 'docker run --rm --name dkp-c81a-ask nginx:1.27-alpine curl -sS http://dkp-c81a-menu | grep title'
chay "docker inspect dkp-c81a-till -f '{{.HostConfig.NetworkMode}}'"
chay 'docker run --rm --name dkp-c81a-ask --network dkp-c81a-cafe nginx:1.27-alpine curl -sS http://dkp-c81a-till | grep title'
khoi doan
chay 'docker exec dkp-c81a-box ls /sys/class/net'
chay 'docker network connect dkp-c81a-two dkp-c81a-box'
chay 'docker exec dkp-c81a-box ls /sys/class/net'
im 'docker rm -f dkp-c81a-menu dkp-c81a-till dkp-c81a-box'
im 'docker network rm dkp-c81a-cafe dkp-c81a-one dkp-c81a-two'
hoc
