#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
docker build --progress=plain --label dkp.lab=c45b -t dkp-c45b:ok ctx >&2 || exit 1
khoi doc
chay 'cat ctx/Dockerfile' || exit 1
chay 'docker image inspect nginx:1.27-alpine dkp-c45b:ok --format '\''{{json .Config.Entrypoint}} {{json .Config.Cmd}}'\''' || exit 1
bash cleanup.sh --yes >&2 || exit 1
mv ctx doc-context || exit 1
hoc
