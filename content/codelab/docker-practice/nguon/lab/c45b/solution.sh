#!/usr/bin/env bash
set -eu
cat > shop/site.conf <<'TXT'
server {
  listen 80;
  root /usr/share/nginx/html;
  location / {
    try_files $uri $uri/ /index.html;
  }
}
TXT
docker build --label dkp.lab=c45b -t dkp-c45b:ok shop
