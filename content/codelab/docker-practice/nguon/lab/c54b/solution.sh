#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c54b -t dkp-c54b:ok --cache-from type=local,src=dkp-c54b-cache ctx > build.log 2>&1
docker run --rm --pull=never --name dkp-c54b-run --label dkp.lab=c54b dkp-c54b:ok
