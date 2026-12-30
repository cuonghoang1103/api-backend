#!/usr/bin/env bash
set -eu
echo 'MODE=demo' > vars.txt
docker run -d --name dkp-c24a-app2 --env-file vars.txt --label dkp.lab=c24a alpine:3.20 sleep 1d
docker exec dkp-c24a-app2 printenv MODE
