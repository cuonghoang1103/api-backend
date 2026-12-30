#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker image inspect nginx:1.27-alpine >/dev/null
mkdir -p empty
echo old > rule
echo new > next
khoi doc
chay 'docker run --label dkp.lab=c73a --name dkp-c73a-base --rm nginx:1.27-alpine ls /etc/nginx'
chay 'docker run --label dkp.lab=c73a --name dkp-c73a-test --rm -v "$PWD/empty:/etc/nginx:ro" nginx:1.27-alpine ls /etc/nginx'
khoi doan
im 'docker run --label dkp.lab=c73a --name dkp-c73a-single -d -v "$PWD/rule:/rule:ro" alpine:3.20 sleep 1d'
chay 'mv next rule'
chay 'docker exec dkp-c73a-single cat /rule'
im 'docker rm -f dkp-c73a-single'
hoc
