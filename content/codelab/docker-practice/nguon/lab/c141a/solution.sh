#!/usr/bin/env bash
set -eu
cd "daily notes"
docker run --pull=never --label dkp.lab=c141a --name dkp-c141a --network=none --rm -v "$PWD":/w:ro -w /w alpine:3.20 sort -u list.txt > sorted.txt
