#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker volume create --label dkp.lab=c75b dkp-c75b-new
docker run --label dkp.lab=c75b --name dkp-c75b-unpack --rm -v dkp-c75b-new:/to -v "$PWD:/src:ro" alpine:3.20 tar -C /to -xzf /src/stock.tgz
docker run --label dkp.lab=c75b --name dkp-c75b-audit --rm -v dkp-c75b-new:/new:ro -v dkp-c75b-old:/old:ro alpine:3.20 sh -c 'for d in /old /new; do cd "$d"; find . -type f | wc -l >&2; sha256sum ./* | LC_ALL=C sort >&2; done; sha256sum ./* | LC_ALL=C sort' > hashes.txt
cat hashes.txt
