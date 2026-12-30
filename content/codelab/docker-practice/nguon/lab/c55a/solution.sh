#!/usr/bin/env bash
set -eu
docker build --check tag || true
cat > tag/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS base
ARG FILE=card.txt
ENV SIZE=small
COPY $FILE /card/
CMD ["cat", "/card/card.txt"]
DOCKER
docker build --check tag
docker build --label dkp.lab=c55a -t dkp-c55a:ok tag
docker run --rm dkp-c55a:ok
