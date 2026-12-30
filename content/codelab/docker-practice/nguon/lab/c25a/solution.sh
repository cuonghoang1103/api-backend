#!/usr/bin/env bash
set -eu
docker logs dkp-c25a-report > failure.log 2>&1
docker update --restart=no dkp-c25a-report
docker stop dkp-c25a-report
docker ps -a --filter name=dkp-c25a
