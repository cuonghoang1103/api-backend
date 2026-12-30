#!/usr/bin/env bash
DON="dkp-c13a-migrate"
source "$(dirname "$0")/../_chay.sh"
im 'docker run --name dkp-c13a-migrate alpine:3.20 echo migrated'
hoc
im 'docker pause dkp-c13a-api; docker rm -f dkp-c13a-worker; docker create --name dkp-c13a-worker alpine:3.20 sleep 1d'
sleep 2
khoi doc
chay 'docker ps -a --filter name=dkp-c13a'
