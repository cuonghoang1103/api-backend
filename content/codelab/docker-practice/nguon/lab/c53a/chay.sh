#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c53a -t dkp-c53a:ok --no-cache ctx >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker run --rm --pull=never --name dkp-c53a-run --label dkp.lab=c53a dkp-c53a:ok ls -l /work/result'
[ "$_ma" -ne 0 ] || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
