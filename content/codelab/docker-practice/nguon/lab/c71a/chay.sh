#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
mkdir dkp-c71a-rates
echo 24 > dkp-c71a-rates/list
docker volume create --label dkp.lab=c71a dkp-c71a-rates
docker volume create --label dkp.lab=c71a dkp-c71a-page
docker image inspect nginx:1.27-alpine >/dev/null
khoi doc
chay 'docker run --label dkp.lab=c71a --name dkp-c71a-list -d -v dkp-c71a-rates:/rates alpine:3.20 sleep 1d'
chay 'docker inspect dkp-c71a-list -f '\''{{range .Mounts}}{{.Type}} {{.Name}} {{.Destination}}{{end}}'\'''
chay 'docker exec dkp-c71a-list ls -A /rates'
khoi doan
im 'docker run --label dkp.lab=c71a --name dkp-c71a-first --rm -v dkp-c71a-page:/usr/share/nginx/html nginx:1.27-alpine sh -c "echo June > /usr/share/nginx/html/index.html"'
chay 'docker run --label dkp.lab=c71a --name dkp-c71a-read --rm -v dkp-c71a-page:/usr/share/nginx/html nginx:1.27-alpine cat /usr/share/nginx/html/index.html'
im 'docker rm -f dkp-c71a-list'
im 'docker volume rm dkp-c71a-rates dkp-c71a-page'
hoc
