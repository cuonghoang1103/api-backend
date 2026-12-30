#!/usr/bin/env bash
set -eu
cat > team/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY list.txt fetch.sh /
RUN --mount=type=cache,id=dkp-c57b,target=/cache sh /fetch.sh
COPY . /src
ARG JOB
LABEL job=$JOB
CMD ["ls", "/lib-app"]
DOCKER
docker build --label dkp.lab=c57b --build-arg JOB=one -t dkp-c57b:ok team
docker build --label dkp.lab=c57b --build-arg JOB=two --progress=plain -t dkp-c57b:ok team
docker run --rm dkp-c57b:ok
