#!/usr/bin/env bash
set -eu
printf 'drafts\n' > notice/.dockerignore
cat > notice/Dockerfile <<'DOCKER'
FROM nginx:1.27-alpine
COPY public /usr/share/nginx/html
LABEL release=preview
EXPOSE 80
HEALTHCHECK --interval=2s --timeout=2s CMD wget -qO- http://127.0.0.1/ || exit 1
DOCKER
docker build --label dkp.lab=c47a -t dkp-c47a:ok notice
docker run -d --name dkp-c47a-web --label dkp.lab=c47a -p 127.0.0.1:28471:80 dkp-c47a:ok
sleep 4
docker ps --filter name=dkp-c47a-web
curl -fsS http://127.0.0.1:28471/
