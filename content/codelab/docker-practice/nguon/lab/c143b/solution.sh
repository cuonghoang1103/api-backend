#!/usr/bin/env bash
set -eu
tar tzf book.tgz
docker run --rm --name dkp-c143b-load --label dkp.lab=c143b -v dkp-c143b-new:/data -v "$PWD:/backup:ro" alpine:3.20 tar xzf /backup/book.tgz -C /
bash open.sh
