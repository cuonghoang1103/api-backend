#!/usr/bin/env bash
set -eu
cat > catalog/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY items.txt /items.txt
RUN sleep 2 && sort /items.txt > /catalog.txt
ARG REV
LABEL rev=$REV
CMD ["cat", "/catalog.txt"]
DOCKER
docker build --label dkp.lab=c51b --build-arg REV=2 -t dkp-c51b:ok catalog
docker build --label dkp.lab=c51b --progress=plain --build-arg REV=3 -t dkp-c51b:ok catalog
docker image inspect dkp-c51b:ok --format '{{index .Config.Labels "rev"}}'
