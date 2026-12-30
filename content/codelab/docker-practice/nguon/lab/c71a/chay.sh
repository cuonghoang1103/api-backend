#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
im 'docker volume create --label dkp.lab=c71a dkp-c71a-rates'
im 'docker volume create --label dkp.lab=c71a dkp-c71a-page'
mkdir dkp-c71a-rates
echo 'coffee 24' > dkp-c71a-rates/prices.txt
} >&2
khoi doc
chay 'ls dkp-c71a-rates'
chay 'docker run -d --name dkp-c71a-app -v dkp-c71a-rates:/rates alpine:3.20 sleep 1d'
chay 'docker exec dkp-c71a-app ls /rates | wc -l'
chay "docker inspect dkp-c71a-app -f '{{range .Mounts}}{{.Type}} {{.Name}} {{.Destination}}{{end}}'"
im 'docker run --rm --name dkp-c71a-first -v dkp-c71a-page:/usr/share/nginx/html nginx:1.27-alpine sh -c "echo June > /usr/share/nginx/html/index.html"'
khoi doan
chay 'docker run --rm --name dkp-c71a-read nginx:1.27-alpine grep "<title>" /usr/share/nginx/html/index.html'
chay 'docker run --rm --name dkp-c71a-read -v dkp-c71a-page:/usr/share/nginx/html nginx:1.27-alpine cat /usr/share/nginx/html/index.html'
im 'docker rm -f dkp-c71a-app'
im 'docker volume rm dkp-c71a-rates dkp-c71a-page'
hoc
