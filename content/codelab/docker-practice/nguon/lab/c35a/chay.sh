#!/usr/bin/env bash
DON="dkp-c35a-a dkp-c35a-b"
source "$(dirname "$0")/../_chay.sh"
hoc
sleep 1
khoi doc
chay 'docker ps -a --size --filter name=dkp-c35a'
im 'docker rm -f dkp-c35a-export dkp-c35a-demo'
im "docker run -d --name dkp-c35a-a alpine:3.20 sh -c 'dd if=/dev/zero of=/tmp/upload.bin bs=1M count=50; sleep 1d'; docker run -d --name dkp-c35a-b alpine:3.20 sleep 1d"
sleep 3
khoi rieng
chay 'docker ps --size --filter name=dkp-c35a'
