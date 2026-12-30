#!/usr/bin/env bash
set -eu
docker container inspect dkp-c11-web1 --format '{{.HostConfig.Memory}}'
docker run -d --name dkp-c11-web2 --hostname web2 --memory 64m --label dkp.lab=c11 alpine:3.20 sleep 1d
docker exec dkp-c11-web2 hostname
