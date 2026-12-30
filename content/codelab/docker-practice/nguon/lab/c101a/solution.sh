#!/usr/bin/env bash
set -eu
sed 's|location / {|location /api { proxy_pass http://api:3000; } location / {|g' conf/site.conf > edited
cat edited > conf/site.conf
docker compose --project-name dkp-c101a exec -T nginx nginx -t
docker compose --project-name dkp-c101a exec -T nginx nginx -s reload
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28101/api 2>/dev/null | grep -qx price; then break; fi
  sleep 1
done
