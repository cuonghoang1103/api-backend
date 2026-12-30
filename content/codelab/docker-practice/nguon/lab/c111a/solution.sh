#!/usr/bin/env bash
set -eu
docker run --label dkp.lab=c111a --pull=never --memory 128m --cpus 0.5 --name dkp-c111a-batch -d --restart on-failure:3 alpine:3.20 sh -c 'echo convert; exit 7'
for i in {1..20}; do
  if docker inspect dkp-c111a-batch -f '{{.RestartCount}} {{.State.Status}}' | grep -qx '3 exited'; then break; fi
  sleep 1
done
