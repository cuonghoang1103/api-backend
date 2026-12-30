#!/usr/bin/env bash
set -eu
cat > visit/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /work
RUN chown 1001:1001 /work
USER 1001:1001
RUN --mount=type=cache,id=dkp-c53b,target=/cache,uid=1001,gid=1001 \
    echo "built by user $(id -u)" > /cache/log && cp /cache/log /work/log
CMD ["cat", "/work/log"]
DOCKER
docker build --label dkp.lab=c53b -t dkp-c53b:ok visit
docker run --rm dkp-c53b:ok
