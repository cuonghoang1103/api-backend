#!/usr/bin/env bash
set -eu
docker run --rm --name dkp-c71b-look --label dkp.lab=c71b nginx:1.27-alpine ls -A /usr/share/nginx/html
docker run -d --name dkp-c71b-web --label dkp.lab=c71b \
  --mount type=volume,src=dkp-c71b-site,dst=/usr/share/nginx/html,volume-nocopy nginx:1.27-alpine
docker exec dkp-c71b-web ls -A /usr/share/nginx/html
docker exec dkp-c71b-web sh -c 'echo spring > /usr/share/nginx/html/index.html'
