#!/usr/bin/env bash
DON="dkp-c11a-mail"
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay 'docker run -d --name dkp-c11a-mail alpine:3.20 echo "report sent"'
sleep 2
chay 'docker ps --filter name=dkp-c11a'
chay 'docker ps -a --filter name=dkp-c11a'
chay 'docker logs dkp-c11a-mail'
hoc
