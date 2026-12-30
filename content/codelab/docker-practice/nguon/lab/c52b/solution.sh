#!/usr/bin/env bash
set -eu
cat > count/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN --mount=type=bind,source=visits.txt,target=/raw/visits.txt \
    grep -c 7 /raw/visits.txt > /summary.txt
CMD ["cat", "/summary.txt"]
DOCKER
docker build --label dkp.lab=c52b -t dkp-c52b:ok count
docker run --rm dkp-c52b:ok
docker history dkp-c52b:ok
