#!/usr/bin/env bash
set -eu
docker run -d --name dkp-c111a-batch --label dkp.lab=c111a --restart on-failure:3 alpine:3.20 sh -c 'echo convert; exit 7'
sleep 4
docker inspect dkp-c111a-batch -f '{{.State.Status}}, exit code {{.State.ExitCode}}'
docker logs dkp-c111a-batch
