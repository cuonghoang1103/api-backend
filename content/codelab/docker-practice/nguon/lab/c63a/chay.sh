#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c63a -t dkp-c63a:ok ctx >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker history dkp-c63a:ok --format '\''{{.Size}} {{.CreatedBy}}'\''' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
