#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
khoi doc
chay 'docker build --progress=plain --label dkp.lab=c41a -t dkp-c41a:ok -f ctx/ops/Pack ctx' || exit 1
chay 'cat ctx/ops/Pack' || exit 1
chay 'cat ctx/rate ctx/ops/rate' || exit 1
chay 'docker run --rm --pull=never --name dkp-c41a-run --label dkp.lab=c41a dkp-c41a:ok' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
