#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"

hoc

cat > ctx/Dockerfile <<'DOCKERFILE'
FROM alpine:3.20 AS tools
RUN mkdir /kit
FROM tools AS dev
RUN touch /kit/sample
FROM alpine:3.20 AS prod
COPY --from=tools /kit /kit
DOCKERFILE

docker build --progress=plain --label dkp.lab=c61b -t dkp-c61b:dev --target dev ctx >&2 || exit 1
docker build --progress=plain --label dkp.lab=c61b -t dkp-c61b:prod ctx >&2 || exit 1
khoi inherit
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:dev ls /kit' || exit 1
chay 'docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:prod ls /kit' || exit 1
