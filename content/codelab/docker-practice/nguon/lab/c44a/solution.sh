#!/usr/bin/env bash
set -eu
cat > press/Dockerfile <<'DOCKER'
FROM alpine:3.20
ARG ISSUE=1
RUN echo "issue $ISSUE" > /issue.txt
ENV DESK=front
CMD ["sh", "-c", "cat /issue.txt; echo \"desk $DESK\""]
DOCKER
docker build --label dkp.lab=c44a --build-arg ISSUE=8 -t dkp-c44a:ok press
docker run --rm dkp-c44a:ok
docker run --rm -e DESK=hall dkp-c44a:ok
