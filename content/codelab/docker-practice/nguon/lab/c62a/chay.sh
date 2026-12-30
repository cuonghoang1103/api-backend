#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c62a -t dkp-c62a:ok ctx >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker run --rm --pull=never --name dkp-c62a-run --label dkp.lab=c62a dkp-c62a:ok /tool echo ready'
[ "$_ma" -ne 0 ] || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
