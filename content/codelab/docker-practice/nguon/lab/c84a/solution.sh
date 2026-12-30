#!/usr/bin/env bash
set -eu
docker run --rm --name dkp-c84a-probe --label dkp.lab=c84a --network container:dkp-c84a-queue \
  alpine:3.20 nc -w 2 127.0.0.1 9000 > status.txt
cat status.txt
docker run -d --name dkp-c84a-helper --label dkp.lab=c84a --network container:dkp-c84a-queue alpine:3.20 sleep 1d
