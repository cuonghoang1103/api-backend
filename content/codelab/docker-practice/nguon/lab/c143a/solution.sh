#!/usr/bin/env bash
set -eu
cat > proxy/home.conf <<'TXT'
server {
    listen 80 default_server;
    server_name _;
    return 404;
}
server {
    listen 80;
    server_name vault.localhost;
    location / { proxy_pass http://vault:8000; }
}
server {
    listen 80;
    server_name status.localhost;
    location / { proxy_pass http://status:8000; }
}
TXT
docker compose exec -T proxy nginx -t
docker compose exec -T proxy nginx -s reload
sleep 1
