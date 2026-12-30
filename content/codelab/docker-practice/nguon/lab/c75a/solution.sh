#!/usr/bin/env bash
set -eu
docker run --rm --name dkp-c75a-pack --label dkp.lab=c75a -v dkp-c75a-orders:/from:ro -v "$PWD/out:/to" \
  alpine:3.20 tar -C /from -czf /to/orders.tgz .
tar -tzf out/orders.tgz
