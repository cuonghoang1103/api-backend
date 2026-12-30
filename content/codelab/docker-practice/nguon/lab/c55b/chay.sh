#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir two
cat > two/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS css
RUN sleep 5 && echo css > /css.txt
FROM alpine:3.20 AS js
RUN sleep 5 && echo js > /js.txt
FROM alpine:3.20
COPY --from=css /css.txt /
COPY --from=js /js.txt /
DOCKER
} >&2
khoi doan
chay 'time docker build --no-cache -q -t dkp-c55b:two two'
im 'docker image rm dkp-c55b:two'
im 'bash setup.sh'
khoi truoc
chay 'time docker build --no-cache -q -t dkp-c55b:ok pair'
im 'bash cleanup.sh --yes'
hoc
