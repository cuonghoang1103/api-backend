#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c41a -t dkp-c41a:ok -f ctx/ops/Pack ctx
docker run --rm --pull=never --name dkp-c41a-run --label dkp.lab=c41a dkp-c41a:ok
