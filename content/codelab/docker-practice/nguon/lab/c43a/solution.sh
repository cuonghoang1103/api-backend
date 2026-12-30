#!/usr/bin/env bash
set -eu
cat > desk/Dockerfile <<'DOCKER'
FROM alpine:3.20
ENV SHIFT=day
CMD ["sh", "-c", "exec echo \"shift: $SHIFT\""]
DOCKER
docker build --label dkp.lab=c43a -t dkp-c43a:ok desk
docker run --rm dkp-c43a:ok
docker run --rm -e SHIFT=night dkp-c43a:ok
