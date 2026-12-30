#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY list /list
RUN sort /list > /out
ARG REV
LABEL rev=$REV
EOF
docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:ok --build-arg REV=2 ctx
docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:ok --build-arg REV=3 ctx
docker image inspect dkp-c51b:ok --format '{{index .Config.Labels "rev"}}'
