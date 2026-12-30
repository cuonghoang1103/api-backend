#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c75a --name dkp-c75a-pack -d -v dkp-c75a-orders:/from:ro -v "$PWD/out:/to" alpine:3.20 sleep 1d
docker exec dkp-c75a-pack tar -C /from -czf /to/day.tgz .
docker exec dkp-c75a-pack tar -tzf /to/day.tgz
ls -l out/day.tgz
