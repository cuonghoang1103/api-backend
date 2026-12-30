#!/usr/bin/env bash
DON="dkp-c21b-shop dkp-c21b-shop2 dkp-c21b-test"
source "$(dirname "$0")/../_chay.sh"
im 'docker run -d --name dkp-c21b-shop -p 127.0.0.1:28212:80 nginx:1.27-alpine'
sleep 2
khoi ten
chay 'docker run -d --name dkp-c21b-shop -p 127.0.0.1:28213:80 nginx:1.27-alpine'
chay 'echo $?'
chay 'docker ps -a --filter name=dkp-c21b'
khoi cong
chay 'docker run -d --name dkp-c21b-shop2 -p 127.0.0.1:28212:80 nginx:1.27-alpine'
chay 'docker ps -a --filter name=dkp-c21b'
khoi ngau
chay 'docker run -d --name dkp-c21b-test -p 127.0.0.1::80 nginx:1.27-alpine'
chay 'docker port dkp-c21b-test'
