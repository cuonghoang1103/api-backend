#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker run -d --name dkp-c82a-api nginx:1.27-alpine
docker run -d --name dkp-c82a-swap -p 127.0.0.1:28201:8080 nginx:1.27-alpine
sleep 1
} >&2
khoi doc
chay "docker image inspect nginx:1.27-alpine -f '{{json .Config.ExposedPorts}}'"
chay "docker ps --filter name=dkp-c82a-api --format '{{.Names}} · {{.Ports}}'"
chay 'docker port dkp-c82a-api | wc -l'
khoi doan
chay 'docker port dkp-c82a-swap'
chay 'curl -sS http://127.0.0.1:28201; echo "exit=$?"'
chay 'docker exec dkp-c82a-swap netstat -lnt | grep -c ":80 "'
im 'docker rm -f dkp-c82a-api dkp-c82a-swap'
hoc
