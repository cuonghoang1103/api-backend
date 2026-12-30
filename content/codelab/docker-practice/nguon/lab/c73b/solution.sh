#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c73b --name dkp-c73b-prep --rm -v "$PWD/drafts:/out" alpine:3.20 sh -c 'chown 1002:1002 /out && chmod 700 /out'
docker run --label dkp.lab=c73b --name dkp-c73b-job -d -u 1002:1002 -v "$PWD/drafts:/out" alpine:3.20 sleep 1d
docker exec dkp-c73b-job sh -c 'echo done > /out/result'
