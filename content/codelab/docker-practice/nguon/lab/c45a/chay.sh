#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir web
echo 'const shop = "__SHOP__";' > web/app.js
cat > web/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG NEXT_PUBLIC_SHOP
COPY app.js /app.js
RUN sed -i "s/__SHOP__/$NEXT_PUBLIC_SHOP/" /app.js
CMD ["cat", "/app.js"]
DOCKER
docker build -q --build-arg NEXT_PUBLIC_SHOP=blue -t dkp-c45a:web web
} >&2
khoi doan
chay 'docker run --rm -e NEXT_PUBLIC_SHOP=green dkp-c45a:web'
im 'docker image rm dkp-c45a:web'
hoc
