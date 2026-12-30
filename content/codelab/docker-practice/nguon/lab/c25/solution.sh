#!/usr/bin/env bash
set -eu
docker container inspect dkp-c25-api --format '{{json .HostConfig.RestartPolicy}}'
docker run -d --name dkp-c25-api2 --restart on-failure:3 --health-cmd 'test -d /tmp' --health-interval 1s --label dkp.lab=c25 alpine:3.20 sleep 1d
sleep 3
docker ps --filter name=dkp-c25
