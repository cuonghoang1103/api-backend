#!/usr/bin/env bash
set -eu
cat > ctx/site.conf <<'EOF'
server {
  listen 80;
  root /usr/share/nginx/html;
  location / { try_files $uri /index.html; }
}
EOF
docker build --progress=plain --label dkp.lab=c45b -t dkp-c45b:ok ctx
docker run --rm --pull=never --name dkp-c45b-run --label dkp.lab=c45b dkp-c45b:ok sh -ec 'nginx; wget -qO- http://127.0.0.1/orders; wget -qO- http://127.0.0.1/theme.css'
