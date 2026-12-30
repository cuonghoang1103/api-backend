#!/usr/bin/env bash
set -eu
curl -s http://127.0.0.1:28232 | grep title
docker network connect dkp-c83b-inner dkp-c83b-proxy
cat > proxy.conf <<'CONF'
server {
  listen 80;
  location / {
    proxy_pass http://dkp-c83b-api:80;
  }
}
CONF
docker restart -t 1 dkp-c83b-proxy
sleep 1
curl -s http://127.0.0.1:28232 | grep title
