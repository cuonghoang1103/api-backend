#!/usr/bin/env bash
set -eu
cat > tool/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS base
WORKDIR /app
COPY report.sh ./
CMD ["sh", "report.sh"]

FROM base AS dev
COPY samples ./samples

FROM base AS prod
DOCKER
docker build --label dkp.lab=c61b --target dev -t dkp-c61b:dev tool
docker build --label dkp.lab=c61b -t dkp-c61b:prod tool
docker run --rm dkp-c61b:dev ls /app
docker run --rm dkp-c61b:prod ls /app
