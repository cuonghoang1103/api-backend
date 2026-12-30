#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"

hoc

khoi shell
cat > ctx/Dockerfile <<'DOCKERFILE'
FROM alpine:3.20
ENTRYPOINT echo daily
CMD ["weekly"]
DOCKERFILE
chay 'cat ctx/Dockerfile' || exit 1
docker build --progress=plain --label dkp.lab=c43b -t dkp-c43b:ok ctx >&2 || exit 1
chay 'docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok monthly' || exit 1
