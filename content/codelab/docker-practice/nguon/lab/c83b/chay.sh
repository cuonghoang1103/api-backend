#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker network create --label dkp.lab=c83b dkp-c83b-lab
docker run -d --name dkp-c83b-stock --network dkp-c83b-lab alpine:3.20 nc -lk -s 127.0.0.1 -p 4000 -e echo ready
sleep 1
} >&2
khoi loi
chay 'docker exec dkp-c83b-stock nc -w 2 127.0.0.1 4000'
chay 'docker run --rm --name dkp-c83b-call --network dkp-c83b-lab nginx:1.27-alpine curl -sS -m 3 telnet://dkp-c83b-stock:4000'
chay 'docker exec dkp-c83b-stock netstat -lnt | grep 4000'
im 'docker rm -f dkp-c83b-stock'
im 'docker network rm dkp-c83b-lab'
hoc
