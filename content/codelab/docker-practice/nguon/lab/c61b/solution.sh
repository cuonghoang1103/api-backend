#!/usr/bin/env bash
set -eu
sed 's/FROM alpine:3.20 AS dev/FROM base AS dev/' ctx/Dockerfile > revised
mv revised ctx/Dockerfile
docker build --progress=plain --label dkp.lab=c61b -t dkp-c61b:dev --target dev ctx
docker build --progress=plain --label dkp.lab=c61b -t dkp-c61b:prod ctx
docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:dev cat /out /sample
docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:prod
