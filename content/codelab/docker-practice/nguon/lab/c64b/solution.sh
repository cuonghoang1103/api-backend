#!/usr/bin/env bash
set -eu
docker run --rm --read-only dkp-c64b:ok || true
docker run --name dkp-c64b-job --label dkp.lab=c64b --read-only --tmpfs /tmp:rw,noexec,nosuid,size=8m \
  --pids-limit 32 --memory 64m dkp-c64b:ok
