#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'DOCKERFILE'
FROM alpine:3.20
COPY list /list
RUN <<EOF
set -e
test -s /list
echo ready > /receipt
EOF
DOCKERFILE
if docker build --progress=plain --label dkp.lab=c42b -t dkp-c42b:ok ctx; then exit 1; fi
printf '%s\n' 'ok' > ctx/list
docker build --progress=plain --label dkp.lab=c42b -t dkp-c42b:ok ctx
