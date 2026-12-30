#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c121a-tally
docker inspect dkp-c121a-tally -f '{{.State.Error}}'
docker run --label dkp.lab=c121a --pull=never --memory 128m --cpus 0.5 --name dkp-c121a-fix --rm alpine:3.20 which wc
docker run --label dkp.lab=c121a --pull=never --memory 128m --cpus 0.5 --name dkp-c121a-fixed alpine:3.20 wc -c /etc/hostname
