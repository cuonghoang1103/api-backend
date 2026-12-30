#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir empty
(cd empty && exec python3 -m http.server 28206 --bind 127.0.0.1) >/dev/null 2>&1 &
may=$!
sleep 1
} >&2
khoi loi
chay "docker run -d --name dkp-c82b-news -p 127.0.0.1:28206:80 nginx:1.27-alpine 2>&1 | grep -o 'failed to bind.*'"
chay 'docker ps --filter name=dkp-c82b --filter publish=28206 | wc -l'
chay "ss -ltnp 'sport = :28206'"
im 'docker rm -f dkp-c82b-news'
kill "$may"
hoc
