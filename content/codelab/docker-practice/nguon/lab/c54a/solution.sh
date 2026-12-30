#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c54a -t dkp-c54a:ok --cache-to type=local,dest=dkp-c54a-cache,mode=max ctx
ls dkp-c54a-cache
docker run --rm --pull=never --name dkp-c54a-run --label dkp.lab=c54a dkp-c54a:ok
