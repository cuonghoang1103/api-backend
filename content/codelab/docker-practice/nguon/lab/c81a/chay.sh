#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c81a dkp-c81a-net
docker network create --label dkp.lab=c81a dkp-c81a-side
docker run --label dkp.lab=c81a --name dkp-c81a-demo -d --network dkp-c81a-net alpine:3.20 sleep 1d
khoi doc
chay 'docker exec dkp-c81a-demo sh -c "ip -o -4 addr | awk '\''{print \$2}'\''"'
chay 'docker network connect dkp-c81a-side dkp-c81a-demo'
chay 'docker exec dkp-c81a-demo sh -c "ip -o -4 addr | awk '\''{print \$2}'\''"'
khoi doan
chay 'docker run --label dkp.lab=c81a --name dkp-c81a-dns --rm --network dkp-c81a-net alpine:3.20 grep -c '\''nameserver 127.0.0.11'\'' /etc/resolv.conf'
im 'docker rm -f dkp-c81a-demo'
im 'docker network rm dkp-c81a-net dkp-c81a-side'
hoc
