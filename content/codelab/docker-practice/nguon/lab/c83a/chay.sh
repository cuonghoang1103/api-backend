#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker network create --label dkp.lab=c83a dkp-c83a-lab
docker run -d --name dkp-c83a-blue --network dkp-c83a-lab --network-alias menu alpine:3.20 nc -lk -p 4000 -e echo blue
docker run -d --name dkp-c83a-green --network dkp-c83a-lab --network-alias menu alpine:3.20 nc -lk -p 4000 -e echo green
docker run -d --name dkp-c83a-desk --network dkp-c83a-lab alpine:3.20 sleep 1d
docker run -d --name dkp-c83a-shop --network dkp-c83a-lab -p 127.0.0.1:28231:80 nginx:1.27-alpine
sleep 1
} >&2
khoi doc
chay "docker inspect dkp-c83a-blue dkp-c83a-green -f '{{.Name}} {{range .NetworkSettings.Networks}}{{.Aliases}}{{end}}'"
chay "docker exec dkp-c83a-desk sh -c 'for i in 1 2 3 4 5 6 7 8; do nc -w 2 menu 4000; done' | sort | uniq -c"
khoi doan
chay "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28231"
chay "docker run --rm --name dkp-c83a-near --network dkp-c83a-lab nginx:1.27-alpine curl -sS -m 3 http://dkp-c83a-shop:28231"
chay "docker run --rm --name dkp-c83a-near --network dkp-c83a-lab nginx:1.27-alpine curl -s -o /dev/null -w '%{http_code}\n' http://dkp-c83a-shop:80"
im 'docker rm -f dkp-c83a-blue dkp-c83a-green dkp-c83a-desk dkp-c83a-shop'
im 'docker network rm dkp-c83a-lab'
hoc
