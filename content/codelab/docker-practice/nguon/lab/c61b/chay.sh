#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir kit
cat > kit/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS tools
RUN mkdir /kit && echo ok > /kit/run
FROM tools AS dev
RUN echo test > /kit/sample
FROM alpine:3.20 AS prod
COPY --from=tools /kit /kit
DOCKER
docker build -q --target dev -t dkp-c61b:kitdev kit
docker build -q -t dkp-c61b:kitprod kit
} >&2
khoi doan
chay 'docker run --rm dkp-c61b:kitdev ls /kit'
chay 'docker run --rm dkp-c61b:kitprod ls /kit'
im 'docker image rm dkp-c61b:kitdev dkp-c61b:kitprod'
hoc
