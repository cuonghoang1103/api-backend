#!/usr/bin/env bash
set -eu
docker run --pull=never --label dkp.lab=c143b --name dkp-c143b --network=none --rm -v dkp-c143b-data:/data:ro alpine:3.20 tar czf - -C /data . > notes.tgz
tar tzf notes.tgz
