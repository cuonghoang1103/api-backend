#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c64b -t dkp-c64b:ok ctx
docker run --pull=never --name dkp-c64b-job --label dkp.lab=c64b --read-only --tmpfs /tmp:rw,noexec,nosuid,size=8m --pids-limit 32 --memory 64m --cpus 0.5 dkp-c64b:ok
