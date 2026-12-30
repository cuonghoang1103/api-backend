#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker image inspect nginx:1.27-alpine >/dev/null
docker network create --label dkp.lab=c83a dkp-c83a-net
docker run --label dkp.lab=c83a --name dkp-c83a-client -d --network dkp-c83a-net alpine:3.20 sleep 1d
docker run --label dkp.lab=c83a --name dkp-c83a-one -d --network dkp-c83a-net --network-alias dkp-c83a-pool alpine:3.20 sleep 1d
docker run --label dkp.lab=c83a --name dkp-c83a-two -d --network dkp-c83a-net --network-alias dkp-c83a-pool alpine:3.20 sleep 1d
docker run --label dkp.lab=c83a --name dkp-c83a-web -d --network dkp-c83a-net -p 127.0.0.1:28301:80 nginx:1.27-alpine
docker exec dkp-c83a-web sh -c 'echo ready > /usr/share/nginx/html/index.html'
for attempt in 1 2 3 4 5; do
  if docker exec dkp-c83a-client wget -qO- -T 2 http://dkp-c83a-web:80/ >/dev/null 2>&1; then break; fi
  sleep 1
done
khoi doc
chay 'docker exec dkp-c83a-client grep -c '\''nameserver 127.0.0.11'\'' /etc/resolv.conf'
chay 'docker exec dkp-c83a-client sh -c '\''getent hosts dkp-c83a-pool | wc -l'\'''
khoi doan
chay 'docker exec dkp-c83a-client wget -qO- -T 3 http://dkp-c83a-web:80/'
im 'docker rm -f dkp-c83a-client dkp-c83a-one dkp-c83a-two dkp-c83a-web'
im 'docker network rm dkp-c83a-net'
hoc
