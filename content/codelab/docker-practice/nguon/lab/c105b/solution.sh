#!/usr/bin/env bash
set -eu
sed 's|href="http://api:3000|href="|g' web.js > edited
cat edited > web.js
cat > conf/site.conf <<'END_FILE'
server {
  listen 80;
  location /api/ {
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_pass http://api:3000;
  }
  location /_next/static/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    proxy_pass http://web:3000;
  }
  location / { proxy_pass http://web:3000; }
}
END_FILE
docker compose --project-name dkp-c105b up -d --pull never --no-build --force-recreate web api
docker compose --project-name dkp-c105b up -d --pull never --no-build --force-recreate nginx
docker compose --project-name dkp-c105b exec -T nginx nginx -t
docker compose --project-name dkp-c105b exec -T nginx nginx -s reload
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28106/api/info 2>/dev/null | grep -q http; then break; fi
  sleep 1
done
