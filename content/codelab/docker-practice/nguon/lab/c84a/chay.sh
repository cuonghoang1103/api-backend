#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker run -d --name dkp-c84a-site -p 127.0.0.1:28241:80 nginx:1.27-alpine
docker run -d --name dkp-c84a-robot nginx:1.27-alpine sleep 1d
sleep 1
} >&2
khoi doc
chay "curl -s -o /dev/null -w '%{http_code}\n' http://localhost:28241"
chay 'docker exec dkp-c84a-robot curl -sS http://localhost:28241'
khoi doan
chay "docker run --rm --name dkp-c84a-side --network container:dkp-c84a-site nginx:1.27-alpine curl -s -o /dev/null -w '%{http_code}\n' http://localhost"
chay "docker run --rm --name dkp-c84a-side nginx:1.27-alpine curl -sS http://localhost"
im 'docker rm -f dkp-c84a-site dkp-c84a-robot'
hoc
