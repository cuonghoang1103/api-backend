#!/usr/bin/env bash
set -eu
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location /api/ { proxy_pass http://api:3000; }
  location / { return 200 "welcome\n"; }
}
TXT
docker compose exec -T nginx nginx -t
docker compose exec -T nginx nginx -s reload
sleep 1
curl -s http://127.0.0.1:28101/api/price
