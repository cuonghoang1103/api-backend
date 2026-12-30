#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c35a
docker cp dkp-c35a-export:/tmp/result.bin result.bin
wc -c result.bin
