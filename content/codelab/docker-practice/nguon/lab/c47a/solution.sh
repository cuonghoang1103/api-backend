#!/usr/bin/env bash
set -eu
printf '%s\n' 'drafts' > ctx/.dockerignore
cat > ctx/Dockerfile <<'EOF'
FROM nginx:1.27-alpine
COPY site /usr/share/nginx/html
LABEL release=preview
EXPOSE 80
HEALTHCHECK --interval=2s CMD wget -qO- http://127.0.0.1/ || exit 1
EOF
docker build --progress=plain --label dkp.lab=c47a -t dkp-c47a:ok ctx
docker run -d --pull=never --name dkp-c47a-web --label dkp.lab=c47a -p 127.0.0.1:28471:80 dkp-c47a:ok
docker logs dkp-c47a-web
for i in {1..15}; do
  [ "$(docker inspect dkp-c47a-web --format '{{.State.Health.Status}}')" = healthy ] && break
  sleep 1
done
curl -fsS http://127.0.0.1:28471/
