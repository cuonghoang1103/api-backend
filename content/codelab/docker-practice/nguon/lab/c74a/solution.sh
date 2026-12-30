#!/usr/bin/env bash
set -eu
docker logs --tail 1 dkp-c74a-try
docker run -d --name dkp-c74a-web --label dkp.lab=c74a --read-only \
  --tmpfs /var/cache/nginx:size=16m --tmpfs /run:size=1m nginx:1.27-alpine
docker exec dkp-c74a-web wget -qO- http://127.0.0.1/ | grep title
docker exec dkp-c74a-web touch /etc/nginx/x || true
