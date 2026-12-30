#!/usr/bin/env bash
set -eu
docker exec dkp-c24-trial printenv MODE
docker exec dkp-c24-trial id -u
docker run -d --name dkp-c24-review -e MODE=review --user 1002:1002 --label dkp.lab=c24 alpine:3.20 sleep 1d
docker exec dkp-c24-review printenv MODE
docker exec dkp-c24-review id -u
