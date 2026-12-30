#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
sleep 3
khoi doc
chay 'docker ps --filter name=dkp-c14a'
chay 'docker diff dkp-c14a-web'
im 'docker rm -f dkp-c14a-web'
hoc
