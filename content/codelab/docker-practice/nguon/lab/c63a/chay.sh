#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir pack
cat > pack/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN head -c 5000000 /dev/urandom > /tmp/parts
RUN wc -c < /tmp/parts > /receipt.txt
RUN rm /tmp/parts
DOCKER
docker build -q -t dkp-c63a:pack pack
} >&2
khoi doc
chay "docker history dkp-c63a:pack --format '{{.Size}}  {{.CreatedBy}}'"
chay 'docker run --rm dkp-c63a:pack ls /tmp'
im 'docker image rm dkp-c63a:pack'
hoc
