#!/usr/bin/env bash
set -eu
docker run --name dkp-c113a-new --label dkp.lab=c113a --log-driver json-file --log-opt max-size=1m --log-opt max-file=2 -v "$PWD/scan.sh:/scan.sh:ro" alpine:3.20 sh /scan.sh > /dev/null
docker logs dkp-c113a-new | head -1
docker logs dkp-c113a-new | tail -1
docker logs dkp-c113a-new | wc -c
