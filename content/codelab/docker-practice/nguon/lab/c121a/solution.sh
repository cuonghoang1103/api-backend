#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c121a
cat launch.txt
docker inspect dkp-c121a-tally -f '{{.State.Error}}'
docker run --rm --name dkp-c121a-look --label dkp.lab=c121a alpine:3.20 which wc
docker run --name dkp-c121a-fixed --label dkp.lab=c121a alpine:3.20 wc -c /etc/hostname
