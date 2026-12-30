#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c71b --name dkp-c71b-base --rm nginx:1.27-alpine ls /usr/share/nginx/html
docker run --label dkp.lab=c71b --name dkp-c71b-web -d --mount type=volume,src=dkp-c71b-site,dst=/usr/share/nginx/html,volume-nocopy nginx:1.27-alpine sleep 1d
docker exec dkp-c71b-web sh -c 'ls -A /usr/share/nginx/html; echo spring > /usr/share/nginx/html/draft.txt'
