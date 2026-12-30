#!/usr/bin/env bash
set -eu
cat > menu/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY --chown=1001:1001 data /data
USER 1001
CMD ["ls", "-ln", "/data"]
DOCKER
docker build --label dkp.lab=c42a -t dkp-c42a:ok menu
docker history dkp-c42a:ok
