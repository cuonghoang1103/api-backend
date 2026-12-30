#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker network create --label dkp.lab=c85a dkp-c85a-lab
docker network create --label dkp.lab=c85a dkp-c85a-far
docker run -d --name dkp-c85a-mail --network dkp-c85a-lab nginx:1.27-alpine
docker run -d --name dkp-c85a-desk --network dkp-c85a-lab nginx:1.27-alpine sleep 1d
docker run -d --name dkp-c85a-bank --network dkp-c85a-far nginx:1.27-alpine
ip=$(docker inspect dkp-c85a-bank -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
sleep 1
} >&2
khoi doc
chay 'docker exec dkp-c85a-desk curl -sS http://dkp-c85a-mial; echo "exit=$?"'
chay 'docker exec dkp-c85a-desk curl -sS -m 3 http://dkp-c85a-mail:8025; echo "exit=$?"'
khoi doan
chay 'time docker exec dkp-c85a-desk curl -sS -m 3 "http://$ip"'
im 'docker rm -f dkp-c85a-mail dkp-c85a-desk dkp-c85a-bank'
im 'docker network rm dkp-c85a-lab dkp-c85a-far'
hoc
