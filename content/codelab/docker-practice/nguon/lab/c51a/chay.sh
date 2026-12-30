#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:one ctx >&2 || exit 1
khoi doc
chay 'touch ctx/list' || exit 1
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:one ctx' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
