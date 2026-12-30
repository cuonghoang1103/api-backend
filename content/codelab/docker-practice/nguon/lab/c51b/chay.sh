#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"

hoc

khoi arg
cat > ctx/Dockerfile <<'DOCKERFILE'
FROM alpine:3.20
ARG STAMP
COPY list /list
RUN sort /list > /sorted
COPY footer /footer
DOCKERFILE
chay 'cat ctx/Dockerfile' || exit 1
echo book > ctx/list
echo footer > ctx/footer
docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:ok --build-arg STAMP=one ctx >&2 || exit 1
chay 'docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:ok --build-arg STAMP=two ctx' || exit 1
