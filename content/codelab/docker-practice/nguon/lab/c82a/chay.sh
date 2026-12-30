#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker image inspect alpine:3.20 >/dev/null
docker run --label dkp.lab=c82a --name dkp-c82a-base -d nginx:1.27-alpine
docker run --label dkp.lab=c82a --name dkp-c82a-wire -d -p 127.0.0.1:28201:9000 alpine:3.20 sleep 1d
khoi doc
chay 'docker inspect dkp-c82a-base -f '\''{{json .Config.ExposedPorts}}'\'''
chay 'docker inspect dkp-c82a-base -f '\''{{json .HostConfig.PortBindings}}'\'''
khoi doan
chay 'docker port dkp-c82a-wire'
im 'docker rm -f dkp-c82a-base dkp-c82a-wire'
hoc
