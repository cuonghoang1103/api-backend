#!/usr/bin/env bash
set -eu
docker volume create --label dkp.lab=c75b dkp-c75b-test
docker run --rm --name dkp-c75b-unpack --label dkp.lab=c75b -v dkp-c75b-test:/to -v "$PWD:/from:ro" \
  alpine:3.20 tar -C /to -xzf /from/stock.tgz
for ten in live test; do
  docker run --rm --name dkp-c75b-sum --label dkp.lab=c75b -v "dkp-c75b-$ten:/d:ro" alpine:3.20 \
    sh -c 'cd /d && find . -type f -exec sha256sum {} + | sort -k2' > "$ten.sum"
done
diff live.sum test.sum && echo same
