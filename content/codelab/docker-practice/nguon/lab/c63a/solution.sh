#!/usr/bin/env bash
set -eu
docker history dkp-c63a:old
cat > cards/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS unpack
COPY archive.tar /tmp/archive.tar
RUN mkdir /app && tar -xf /tmp/archive.tar -C /app card.txt

FROM alpine:3.20
COPY --from=unpack /app /app
CMD ["cat", "/app/card.txt"]
DOCKER
docker build --label dkp.lab=c63a -t dkp-c63a:ok cards
docker history dkp-c63a:ok
docker run --rm dkp-c63a:ok
