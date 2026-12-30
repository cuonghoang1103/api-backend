#!/usr/bin/env bash
set -eu
docker build --label dkp.lab=c54a --cache-to type=local,dest=cache-label,mode=max -t dkp-c54a:ok label
ls cache-label
docker run --rm dkp-c54a:ok
