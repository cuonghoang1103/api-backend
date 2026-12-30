#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
sleep 2
khoi doc
chay 'docker ps --filter name=dkp-c15a'
chay 'docker top dkp-c15a-slow'
chay 'docker exec dkp-c15a-slow ps'
im 'docker rm -f dkp-c15a-slow'
hoc
