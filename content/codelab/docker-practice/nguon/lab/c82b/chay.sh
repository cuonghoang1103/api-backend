#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker run --label dkp.lab=c82b --name dkp-c82b-one -d -p 127.0.0.1:28206:9000 alpine:3.20 sleep 1d
khoi loi
chay 'docker run --label dkp.lab=c82b --name dkp-c82b-two -d -p 127.0.0.1:28206:8000 alpine:3.20 sleep 1d'
chay 'docker ps -a --filter label=dkp.lab=c82b --format '\''{{.Names}} {{.Ports}}'\'''
im 'docker rm -f dkp-c82b-one dkp-c82b-two'
hoc
