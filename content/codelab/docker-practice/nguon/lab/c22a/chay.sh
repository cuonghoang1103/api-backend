#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi doc
chay 'docker ps -a --filter name=dkp-c22a'
chay 'docker logs dkp-c22a-import'
im 'docker rm -f dkp-c22a-import'
hoc
